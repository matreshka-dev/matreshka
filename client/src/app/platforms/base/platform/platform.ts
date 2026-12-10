import { HttpClient } from '@angular/common/http';
import { DOCUMENT, inject, InjectionToken, signal } from '@angular/core';
import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { PlatformId } from '@matreshka/client-bff-protocol/enums/platform-id';
import { type AppBackMessage, type AppNavigateMessage, type AppReconnectInfoMessage, type AppReloadMessage, type AppStorageValueMessage, type HandshakeMessage as BffHandshakeMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/app/index';
import type { PlatformSetColorSchemeMode } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-set-color-scheme-message';
import { type PlatformSetColorSchemeMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-set-color-scheme-message';
import { type PlatformSetOverlaysMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-set-overlays-message';
import { type PlatformSetToolsMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-set-tools-message';
import { type PlatformShowNativePickerMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-show-native-picker-message';
import { type AppClientStateMessage, createAppClientStateMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/app/index';
import { ClientState } from '@matreshka/client-bff-protocol/types/client-state';
import type { WebMcpToolConfig } from '@matreshka/client-bff-protocol/types/web-mcp-tool-config';
import { parseContextPath } from '@matreshka/shared/utils/parse-context-path';
import { filter, firstValueFrom, take } from 'rxjs';
import { clientBffProtocolVersion } from '../../../client-bff-protocol-version';
import { ServerComponent } from '../../../components/server/server-component';
import type {
  Overlay,
  ServerComponentConfig,
} from '../../../components/server/server-component-config';
import { registerWebMcpTools } from '../../../components/server/webmcp/register-entry-tools';
import { ColorSchemeStatusService } from '../../../services/color-scheme-status.service';
import { ComponentHubService } from '../../../services/component-hub.service';
import { ContextHubService } from '../../../services/context-hub.service';
import { FontRegistryService } from '../../../services/font-registry.service';
import { LocalFileService } from '../../../services/local-file.service';
import { MediaStreamService } from '../../../services/media-stream.service';
import { MediaService } from '../../../services/media.service';
import { PopupService } from '../../../services/popup.service';
import { PostmanService } from '../../../services/postman.service';
import { RecordingService } from '../../../services/recording.service';
import { UpdateService } from '../../../services/update.service';
import { WINDOW } from '../../../tokens/window';
import { applyFontsToDocument } from '../../../utils/app-fonts';
import {
  applyColorSchemePreference,
  applyStoredColorSchemePreference,
  getStoredPrefersColorScheme,
} from '../../../utils/apply-color-scheme-preference';
import { registerColors } from '../../../utils/register-colors';
import { stringIsExternalUrl } from '../../../utils/string-is-external-url';
import { syncConfigColorsToElement } from '../../../utils/sync-config-colors-to-element';
import {
  completeTargetedAction,
  failTargetedAction,
  runTargetedAction,
} from '../../../utils/targeted-action';

export const PLATFORM = new InjectionToken<Platform>('');

export abstract class Platform {
  abstract storage: any; // TODO убрать any
  window = inject(WINDOW);
  document = inject(DOCUMENT);
  postman = inject(PostmanService);
  protected componentHub = inject(ComponentHubService);
  private readonly contextHub = inject(ContextHubService);
  private readonly popupService = inject(PopupService);
  private readonly mediaService = new MediaService(
    this.postman,
    this.contextHub,
    this.componentHub,
    this.popupService,
  );
  private readonly mediaStreamService = new MediaStreamService(this.postman);
  private readonly http = inject(HttpClient);
  /** Реестр LocalFile (picker / recording); команды upload/destroy с BFF. */
  readonly localFileService = new LocalFileService(this.postman, this.http);
  private readonly recordingService = new RecordingService(
    this.postman,
    this.mediaStreamService,
    this.localFileService,
    this.contextHub,
    this.componentHub,
    this.popupService,
  );
  private readonly fontRegistry = inject(FontRegistryService);
  protected readonly updateService = inject(UpdateService);
  private readonly colorSchemeStatus = inject(ColorSchemeStatusService);
  private readonly nativePickerInputs = new Map<string, HTMLInputElement>();

  /** Конфиги платформенных оверлеев (вне страницы, переживают навигацию). */
  readonly platformOverlays = signal<Overlay[]>([]);
  private unregisterPlatformTools: () => void = () => undefined;
  private readonly defaultColorClasses = new Set<string>();
  serverInstanceId?: string;
  router = inject(Router);
  abstract id(): PlatformId; // Уникальный идентификатор платформы для распознавания на сервере

  /** Класс платформы на `body` для CSS, в т.ч. скрытие scrollbar (см. `_platform-scroll.scss`). */
  protected applyPlatformBodyClass(): void {
    this.document.body.classList.add(this.id());
  }

  async boot(): Promise<this> {
    this.applyPlatformBodyClass();
    applyStoredColorSchemePreference(this.document);
    this.colorSchemeStatus.refresh();
    this.postman.incomingMessage$.subscribe((message) => {
      if (this.mediaService.handle(message)) {
        return;
      }
      if (this.mediaStreamService.handle(message)) {
        return;
      }
      if (this.recordingService.handle(message)) {
        return;
      }
      if (this.localFileService.handle(message)) {
        return;
      }
      if (isType(BffToClientType.AppReconnectInfo)(message)) {
        if (this.serverInstanceId !== message.payload.serverInstanceId) {
          this.window.location.reload();
        }
        return;
      }
      if (isType(BffToClientType.Handshake)(message)) {
        const payload = message.payload;
        if (!payload) {
          return;
        }
        if (payload.protocolVersion !== clientBffProtocolVersion) {
          void this.updateService.handleProtocolVersionSkew(
            payload.protocolVersion,
          );
          return;
        }
        if (!this.serverInstanceId) {
          this.serverInstanceId = payload.serverInstanceId;
        } else if (this.serverInstanceId !== payload.serverInstanceId) {
          this.window.location.reload();
        }
        registerColors(payload.settings.colors.registry);
        syncConfigColorsToElement(
          this.document,
          this.document.documentElement,
          payload.settings.colors.default,
          this.defaultColorClasses,
        );
        this.fontRegistry.setConfig(payload.settings.fonts);
        applyFontsToDocument(this.document, payload.settings.fonts);
        if (payload.settings.analytics?.yandex) {
          const counterId = payload.settings.analytics.yandex.id;
          const scriptTag = document.createElement('script');
          scriptTag.setAttribute('type', 'text/javascript');
          scriptTag.textContent = `(function(m,e,t,r,i,k,a){
      m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
      m[i].l=1*new Date();
      for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
      k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${counterId}', 'ym');
  
    ym(${counterId}, 'init', {webvisor:true, clickmap:true, ecommerce:"dataLayer", accurateTrackBounce:true, trackLinks:true});`;
          this.document.getElementsByTagName('head')[0].appendChild(scriptTag);
        }
        return;
      }
      if (isType(BffToClientType.AppReload)(message)) {
        this.window.location.reload();
        return;
      }
      if (isType(BffToClientType.AppNavigate)(message)) {
        if (stringIsExternalUrl(message.payload.path)) {
          this.openExternalLink(message.payload.path);
          return;
        }
        void this.waitForRouterNavigation(() =>
          this.router.navigateByUrl(message.payload.path),
        );
        return;
      }
      if (isType(BffToClientType.AppBack)(message)) {
        void this.waitForRouterNavigation(() => {
          this.window.history.back();
        });
        return;
      }
      if (isType(BffToClientType.PlatformSetOverlays)(message)) {
        this.runPlatformAction(message.target, () => {
          this.applyPlatformOverlays(message.payload.overlays as Overlay[]);
        });
        return;
      }
      if (isType(BffToClientType.PlatformSetTools)(message)) {
        this.runPlatformAction(message.target, () => {
          this.applyPlatformTools(message.payload.tools);
        });
        return;
      }
      if (isType(BffToClientType.PlatformShowNativePicker)(message)) {
        this.runPlatformAction(message.target, () =>
          this.showNativePickerAsync(message),
        );
        return;
      }
      if (isType(BffToClientType.PlatformSetColorScheme)(message)) {
        this.runPlatformAction(message.target, () => {
          applyColorSchemePreference(this.document, message.payload.mode, true);
          this.colorSchemeStatus.refresh();
          this.onColorSchemePreferenceApplied(message.payload.mode);
        });
        return;
      }
      if (isType(BffToClientType.AppStorageValue)(message)) {
        this.storage.setItem(message.payload.key, message.payload.value);
        return;
      }
    });
    this.router.events.subscribe(async (event) => {
      if (event instanceof NavigationStart) {
        this.componentHub.destroyActivePageEntry();
        await this.syncClientState(
          new URL(this.window.location.origin + event.url),
        );
      }
    });
    return this;
  } // Загрузка платформы - например загрузка SDK из интернета
  abstract payload(): Record<string, unknown>; // Данные платформы, которые должен знать сервер
  abstract language(): Promise<string>; //  https://datatracker.ietf.org/doc/html/rfc5646

  applicationId(): Promise<string> {
    return Promise.resolve(this.window.location.host);
  }

  async generateClientState(url: URL): Promise<ClientState> {
    return {
      route: {
        visitedAt: Date.now(),
        path: url.pathname,
        query: Object.fromEntries(new URLSearchParams(url.search) as any),
      },
      storage: this.storageValues(),
      language: await this.language(),
      userAgent: this.window.navigator.userAgent,
      prefersColorScheme: getStoredPrefersColorScheme() ?? 'system',
      platform: {
        id: this.id(),
        payload: this.payload(),
      },
    };
  }

  async syncClientState(url: URL) {
    const state = await this.generateClientState(url);
    return this.postman.outcomingMessage$.next(
      createAppClientStateMessage(state),
    );
  }

  protected onColorSchemePreferenceApplied(
    _mode: PlatformSetColorSchemeMode,
  ): void {}

  protected completePlatformAction(target: string): void {
    completeTargetedAction(this.postman, target);
  }

  protected failPlatformAction(target: string, error: unknown): void {
    failTargetedAction(this.postman, target, error);
  }

  protected runPlatformAction(
    target: string,
    action: () => void | Promise<void>,
  ): void {
    runTargetedAction(this.postman, target, action);
  }

  private waitForRouterNavigation(
    start: () => void | Promise<boolean>,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const sub = this.router.events
        .pipe(
          filter(
            (event) =>
              event instanceof NavigationEnd ||
              event instanceof NavigationCancel ||
              event instanceof NavigationError,
          ),
          take(1),
        )
        .subscribe((event) => {
          sub.unsubscribe();
          if (event instanceof NavigationEnd) {
            resolve();
            return;
          }
          if (event instanceof NavigationError) {
            reject(
              new Error(
                event.error instanceof Error
                  ? event.error.message
                  : 'Navigation failed',
              ),
            );
            return;
          }
          reject(new Error('Navigation cancelled'));
        });

      void Promise.resolve(start()).then(
        (result) => {
          if (result === false) {
            sub.unsubscribe();
            reject(new Error('Navigation rejected'));
          }
        },
        (error: unknown) => {
          sub.unsubscribe();
          reject(error);
        },
      );
    });
  }

  abstract storageValues(): Record<string, string>;

  abstract openExternalLink(url: string): void;

  private applyPlatformOverlays(next: Overlay[]) {
    const prev = this.platformOverlays();
    for (const o of prev) {
      this.componentHub.deleteConfig(o.component);
    }
    for (const o of next) {
      this.componentHub.registerConfig(o.component);
    }
    this.platformOverlays.set(next);
  }

  private applyPlatformTools(tools: readonly WebMcpToolConfig[]): void {
    this.unregisterPlatformTools();
    this.unregisterPlatformTools = registerWebMcpTools(
      this.document,
      tools,
      this.postman,
      {
        conditionsMet: (conditions) =>
          this.componentHub.conditionsMet(conditions),
        contextChange$: this.contextHub.change$,
        replacePlaceholders: (key) => this.contextHub.replacePlaceholders(key),
      },
    );
  }

  private showNativePickerAsync(
    message: PlatformShowNativePickerMessage,
  ): Promise<void> {
    const { contextId } = parseContextPath(message.payload.ref);
    return firstValueFrom(this.contextHub.init$(contextId)).then(() => {
      const opened = this.openNativePicker(message.payload);
      if (!opened) {
        throw new Error('Native picker anchor not found');
      }
    });
  }

  private openNativePicker(
    payload: PlatformShowNativePickerMessage['payload'],
  ): boolean {
    const instances = this.componentHub.getInstancesByComponentId(
      payload.component_id,
    );
    let opened = false;
    for (const instance of instances) {
      if (this.openNativePickerForInstance(payload, instance)) {
        opened = true;
      }
    }
    return opened;
  }

  private openNativePickerForInstance(
    payload: PlatformShowNativePickerMessage['payload'],
    instance: ServerComponent<ServerComponentConfig>,
  ): boolean {
    const anchorElement = this.getNativePickerAnchorElement(instance);
    if (!anchorElement) {
      return false;
    }

    const instanceId = instance.id();
    this.cleanupNativePickerInput(instanceId);

    const input = this.document.createElement('input');
    input.type = payload.inputType;
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    input.style.opacity = '0';
    input.style.position = 'absolute';
    input.style.top = '0';
    input.style.left = '0';
    input.style.width = '0';
    input.style.height = '100%';
    input.style.zIndex = '2';
    input.style.setProperty('border-radius', '0');

    const currentValue = this.contextHub.value(payload.ref);
    const pickerValue = this.toNativePickerValue(
      payload.inputType,
      currentValue,
    );
    if (pickerValue) {
      input.value = pickerValue;
    }

    input.addEventListener('change', () => {
      const { contextId, key } = parseContextPath(payload.ref);
      this.contextHub.setValues(contextId, [
        {
          key,
          value: this.toContextValue(payload.inputType, input.value),
        },
      ]);
      this.cleanupNativePickerInput(instanceId);
    });
    input.addEventListener('blur', () => {
      this.window.setTimeout(() => {
        this.cleanupNativePickerInput(instanceId);
      });
    });

    anchorElement.append(input);
    this.nativePickerInputs.set(instanceId, input);
    input.focus({ preventScroll: true });

    const pickerInput = input as HTMLInputElement & {
      showPicker?: () => void;
    };
    if (typeof pickerInput.showPicker === 'function') {
      try {
        pickerInput.showPicker();
        return true;
      } catch {
        // В некоторых браузерах showPicker может не работать, тогда используем click.
      }
    }

    input.click();
    return true;
  }

  private getNativePickerAnchorElement(
    instance: ServerComponent<ServerComponentConfig>,
  ): HTMLElement | null {
    let anchorElement = instance.elementRef.nativeElement as HTMLElement;
    if (
      this.window
        .getComputedStyle(anchorElement)
        .getPropertyValue('display') === 'contents'
    ) {
      const firstChild = anchorElement.firstElementChild;
      if (firstChild instanceof HTMLElement) {
        anchorElement = firstChild;
      }
    }

    return anchorElement;
  }

  private cleanupNativePickerInput(componentId: string): void {
    this.nativePickerInputs.get(componentId)?.remove();
    this.nativePickerInputs.delete(componentId);
  }

  private toNativePickerValue(
    inputType: PlatformShowNativePickerMessage['payload']['inputType'],
    value: unknown,
  ): string {
    if (value === undefined || value === null || value === '') {
      return '';
    }

    switch (inputType) {
      case 'color':
        return typeof value === 'string' ? value : '';
      case 'date':
        return this.formatDateValue(value);
      case 'time':
        return typeof value === 'string' ? value : '';
      case 'datetime-local':
        return this.formatDatetimeValue(value);
    }
  }

  private toContextValue(
    inputType: PlatformShowNativePickerMessage['payload']['inputType'],
    value: string,
  ): string | undefined {
    if (!value) {
      return undefined;
    }

    switch (inputType) {
      case 'color':
        return value;
      case 'date':
        return new Date(value).toLocaleDateString('en-US', {
          timeZone: 'UTC',
        });
      case 'time':
        return value;
      case 'datetime-local':
        return new Date(value).toISOString();
    }
  }

  private formatDateValue(value: unknown): string {
    const date = new Date(value as string | number | Date);
    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  private formatDatetimeValue(value: unknown): string {
    const date = new Date(value as string | number | Date);
    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  }
}
