import { createDialogShowMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/components/dialog/dialog-show-message";
import { createPopoverShowMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/components/popover/popover-show-message";
import { createDisablePrivacyModeMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/disable-privacy-mode-message";
import { createEnablePrivacyModeMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/enable-privacy-mode-message";
import { createPlatformEnumerateDevicesMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-enumerate-devices-message";
import { createPlatformSetColorSchemeMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-set-color-scheme-message";
import { createPlatformSetOverlaysMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-set-overlays-message";
import { createPlatformSetToolsMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-set-tools-message";
import {
  createPlatformShowNativePickerMessage,
  PlatformNativePickerInputType,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-show-native-picker-message";
import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import { type WebMcpToolCallMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/webmcp/web-mcp-tool-call-message";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
import type {
  DisplayMediaStreamOptions,
  MediaStreamConstraints,
} from "@matreshka/client-bff-protocol/types/media-stream-constraints";
import { type Observable, type Subscription, filter, map } from "rxjs";
import { z } from "zod";
import { Dialog, Popover } from "../../../components";
import type { Overlay } from "../../../components/overlay";
import {
  type WebMcpTool,
  dispatchWebMcpToolCall,
} from "../../../components/webmcp/web-mcp-tool";
import {
  Client,
  Componentable,
  ComponentInstance,
  ContextRefOfValue,
  runWithEntry,
  serializeOverlays,
} from "../../../core";
import { incomingMessageObserver } from "../../../core/utils/incoming-message-observer";
import {
  Audio,
  MediaConfig,
  MediaStreamRef,
  Video,
} from "../../services/media";
import {
  type PopoverShowComponent,
  type PopoverShowPlacement,
  isPopoverShowPlacement,
} from "../../services/popover-show";
import { type RecordingConfig, Recording } from "../../services/recording";
import { clientBackPlatformAction } from "../../utils/client-back-platform-action";
import {
  type NavigateResult,
  clientNavigatePlatformAction,
} from "../../utils/client-navigate-platform-action";
import { clientReloadPlatformAction } from "../../utils/client-reload-platform-action";
import { targetedClientPlatformAction } from "../../utils/targeted-client-platform-action";
import {
  type EnumeratedDeviceInstance,
  enumeratedDeviceSchema,
  toDeviceInstance,
} from "./platform-devices";

export type { NavigateResult };

/**
 * Абстрактный класс платформы, управляющий клиентом и его состоянием.
 */
export abstract class Platform {
  private platformOverlays: Overlay[] = [];
  private platformTools: WebMcpTool[] = [];
  private platformToolsSubscription?: Subscription;

  /**
   * Активный клиент, связанный с платформой.
   */
  constructor(protected readonly client: Client) {}

  /**
   * Выполняет навигацию по указанному пути.
   *
   * @param path Путь, по которому необходимо перейти.
   */
  navigate(path: string): Observable<NavigateResult> {
    return clientNavigatePlatformAction(this.client, path);
  }

  /** Переходит на предыдущую страницу в истории навигации клиента. */
  back(): Observable<void> {
    return clientBackPlatformAction(this.client);
  }

  /**
   * Перезагружает клиентское приложение.
   *
   * Завершение observable — {@link Client.reconnect$} (переподключение WS с тем же token),
   * а не ack с клиента до reload.
   */
  reload(): Observable<void> {
    return clientReloadPlatformAction(this.client);
  }

  /** Включает режим конфиденциальности. */
  enablePrivacyMode(): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) => createEnablePrivacyModeMessage(scope),
    });
  }

  /** Отключает режим конфиденциальности. */
  disablePrivacyMode(): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) => createDisablePrivacyModeMessage(scope),
    });
  }

  /** Явно включает светлую цветовую схему на клиенте. */
  setColorSchemeLight(): Observable<void> {
    return this.setColorScheme("light");
  }

  /** Явно включает тёмную цветовую схему на клиенте. */
  setColorSchemeDark(): Observable<void> {
    return this.setColorScheme("dark");
  }

  /** Сбрасывает выбор темы: снова используется системная схема. */
  setColorSchemeSystem(): Observable<void> {
    return this.setColorScheme("system");
  }

  private setColorScheme(mode: "light" | "dark" | "system"): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createPlatformSetColorSchemeMessage(scope, { mode }),
    });
  }

  /** Отображает диалоговое окно. */
  showDialog(dialog: Dialog): Observable<void> {
    const serializedDialog = dialog.serialize();
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createDialogShowMessage(scope, serializedDialog),
    });
  }

  /**
   * Отображает popover.
   *
   * **source** — элемент, инициировавший открытие (Tab-order, `showPopover({ source })` на клиенте).
   * **anchor** — визуальный якорь (`anchor-name` / `position-anchor`), если отличается от source.
   */
  showPopover(source: PopoverShowComponent, popover: Popover): Observable<void>;
  showPopover(
    placement: PopoverShowPlacement,
    popover: Popover,
  ): Observable<void>;
  showPopover(
    sourceOrPlacement: PopoverShowComponent | PopoverShowPlacement,
    popover: Popover,
  ): Observable<void> {
    const serializedPopover = popover.serialize();
    const wirePayload = isPopoverShowPlacement(sourceOrPlacement)
      ? {
          source: sourceOrPlacement.source.id,
          anchor: sourceOrPlacement.anchor.id,
          popover: serializedPopover,
        }
      : {
          source: sourceOrPlacement.id,
          popover: serializedPopover,
        };
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) => createPopoverShowMessage(scope, wirePayload),
    });
  }

  showDatePicker(
    anchor: ComponentInstance | Componentable,
    ref: ContextRefOfValue<string | undefined>,
  ): Observable<void> {
    return this.showNativePicker(anchor, "date", ref);
  }

  showColorPicker(
    anchor: ComponentInstance | Componentable,
    ref: ContextRefOfValue<string | undefined>,
  ): Observable<void> {
    return this.showNativePicker(anchor, "color", ref);
  }

  showTimePicker(
    anchor: ComponentInstance | Componentable,
    ref: ContextRefOfValue<string | undefined>,
  ): Observable<void> {
    return this.showNativePicker(anchor, "time", ref);
  }

  showDateTimePicker(
    anchor: ComponentInstance | Componentable,
    ref: ContextRefOfValue<string | undefined>,
  ): Observable<void> {
    return this.showNativePicker(anchor, "datetime-local", ref);
  }

  private showNativePicker(
    anchor: ComponentInstance | Componentable,
    inputType: PlatformNativePickerInputType,
    ref: ContextRefOfValue<string | undefined>,
  ): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createPlatformShowNativePickerMessage(scope, {
          component_id: anchor.id,
          inputType,
          ref: ref.toJSON(),
        }),
    });
  }

  /**
   * Задаёт платформенные WebMCP-тулзы. Новый список заменяет предыдущий.
   * Пустой массив снимает глобальные тулзы. Тулзы страницы не затрагиваются.
   * Вызов execute остаётся на BFF.
   */
  setTools(tools: readonly WebMcpTool[]): Observable<void> {
    this.platformTools = [...tools];
    this.ensurePlatformToolsListener();
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createPlatformSetToolsMessage(scope, {
          tools: this.platformTools.map((tool) => tool.serialize()),
        }),
    });
  }

  /** Текущие платформенные WebMCP-тулзы. */
  getTools(): readonly WebMcpTool[] {
    return this.platformTools;
  }

  private ensurePlatformToolsListener(): void {
    if (this.platformToolsSubscription) {
      return;
    }
    const subscription = this.client.incomingMessage$
      .pipe(
        filter((message): message is WebMcpToolCallMessage =>
          isType(ClientToBffType.WebMcpToolCall)(message),
        ),
      )
      .subscribe(
        incomingMessageObserver(this.client, (message) => {
          const tool = this.platformTools.find(
            (item) => item.id === message.target,
          );
          if (!tool) {
            return;
          }
          void dispatchWebMcpToolCall(
            this.client,
            tool,
            message.id,
            message.payload?.input,
          ).catch((error) => {
            this.client.error$.next(error);
          });
        }),
      );
    this.platformToolsSubscription = subscription;
    this.client.destroy$.subscribe(() => {
      subscription.unsubscribe();
      this.platformToolsSubscription = undefined;
    });
  }

  /**
   * Задаёт платформенные оверлеи (anchors + component). Вложенные компоненты участвуют в поиске на сервере;
   * на клиент уходит массив конфигов, как у `properties.overlays` страницы.
   */
  setOverlays(overlays: Overlay[]): Observable<void> {
    for (const o of this.platformOverlays) {
      this.client.removeGlobalComponent(o.component);
    }
    this.platformOverlays = [...overlays];
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createPlatformSetOverlaysMessage(scope, {
          overlays: runWithEntry(this.client.ensureAppOverlayEntry(), () =>
            serializeOverlays(this.platformOverlays),
          ),
        }),
    });
  }

  /**
   * Текущие платформенные оверлеи (как на странице: anchors + экземпляр component на BFF).
   */
  getOverlays(): readonly Overlay[] {
    return this.platformOverlays;
  }

  /**
   * Запрашивает у клиента список доступных media-устройств (navigator.mediaDevices.enumerateDevices()).
   *
   * Документация: https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/enumerateDevices
   */
  enumerateDevices(): Observable<EnumeratedDeviceInstance[]> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) => createPlatformEnumerateDevicesMessage(scope),
      parseSuccess: (unsafeMessage) => {
        if (
          isType(ClientToBffType.PlatformEnumerateDevicesSuccess)(unsafeMessage)
        ) {
          const payload = z
            .strictObject({
              devices: z.array(enumeratedDeviceSchema),
            })
            .parse(unsafeMessage.payload);
          return payload.devices.map((d) => toDeviceInstance(d));
        }
      },
    });
  }

  /**
   * Создаёт `HTMLAudioElement` на клиенте вне DOM.
   * Hot: элемент создаётся при вызове. Observable эмитит объект после ack.
   */
  createAudio(config: MediaConfig = {}): Observable<Audio> {
    const audio = new Audio(this.client, config);
    return audio.open().pipe(map(() => audio));
  }

  /**
   * Создаёт `HTMLVideoElement` на клиенте вне DOM.
   * `Video.id` — ключ реестра, который позже сможет забрать видеокомпонент.
   */
  createVideo(config: MediaConfig = {}): Observable<Video> {
    const video = new Video(this.client, config);
    return video.open().pipe(map(() => video));
  }

  /**
   * Запрашивает `MediaStream` через `navigator.mediaDevices.getUserMedia`.
   * Поток живёт на клиенте; BFF получает {@link MediaStreamRef}.
   */
  getUserMedia(
    constraints?: MediaStreamConstraints,
  ): Observable<MediaStreamRef> {
    const stream = new MediaStreamRef(this.client);
    return stream.openUserMedia(constraints);
  }

  /**
   * Запрашивает захват экрана через `navigator.mediaDevices.getDisplayMedia`.
   */
  getDisplayMedia(
    options?: DisplayMediaStreamOptions,
  ): Observable<MediaStreamRef> {
    const stream = new MediaStreamRef(this.client);
    return stream.openDisplayMedia(options);
  }

  /**
   * Создаёт сессию `MediaRecorder` на клиенте поверх одного или нескольких потоков.
   */
  createRecording(config: RecordingConfig): Observable<Recording> {
    const recording = new Recording(this.client, config);
    return recording.open().pipe(map(() => recording));
  }
}

export * from "./platform-devices";
