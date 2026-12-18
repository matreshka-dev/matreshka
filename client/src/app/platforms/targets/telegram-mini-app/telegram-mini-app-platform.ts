import { PlatformId } from '@matreshka/client-bff-protocol/enums/platform-id';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import { type TelegramMiniAppRequestContactMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/telegram-mini-app/telegram-mini-app-request-contact-message';
import { createErrorMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/error-message';
import { createTelegramMiniAppGetGeolocationSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/telegram-mini-app/telegram-mini-app-get-geolocation-success-message';
import { createTelegramMiniAppRequestContactActionCancelMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/telegram-mini-app/telegram-mini-app-request-contact-action-cancel-message';
import { createTelegramMiniAppRequestContactActionSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/telegram-mini-app/telegram-mini-app-request-contact-action-success-message';
import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { fetchFromObject } from '@matreshka/shared/utils/fetch-from-object';
import { setObjectProperty } from '@matreshka/shared/utils/set-object-property';
import { timer } from 'rxjs';
import type { LocationData, WebApp } from 'telegram-web-app';
import { loadScript } from '../../../utils/load-script';
import { WebPlatform } from '../../base/web-platform';

type TelegramWebViewEventHandler = (
  eventType: string,
  eventData: { result?: string } | undefined,
) => void;

/** Недокументированный API Telegram WebView. */
interface TelegramWebView {
  onEvent(eventType: string, handler: TelegramWebViewEventHandler): void;
  offEvent(eventType: string, handler: TelegramWebViewEventHandler): void;
}

declare module 'telegram-web-app' {
  interface Telegram {
    WebView: TelegramWebView;
  }
}

type TelegramContact = {
  phone_number: string;
  first_name: string;
  last_name?: string;
  user_id: number;
};

let webApp: WebApp;

class TelegramMiniAppStorage {
  private _values: Record<string, string> = {};

  boot(): Promise<void> {
    if (webApp.isVersionAtLeast('9.0')) {
      return new Promise((resolve) => {
        webApp.DeviceStorage.getItem('storage', (_error, serializedValues) => {
          this._values = this.parseValues(serializedValues);
          resolve();
        });
      });
    } else {
      this._values = this.parseValues(localStorage.getItem('storage'));
      return Promise.resolve();
    }
  }

  private parseValues(
    serializedValues: string | null | undefined,
  ): Record<string, string> {
    return serializedValues
      ? (JSON.parse(serializedValues) as Record<string, string>)
      : {};
  }

  private save() {
    if (webApp.isVersionAtLeast('9.0')) {
      webApp.DeviceStorage.setItem('storage', JSON.stringify(this._values));
    } else {
      localStorage.setItem('storage', JSON.stringify(this._values));
    }
  }

  setItem(key: string, value: string | undefined) {
    setObjectProperty(this._values, key, value);
    this.save();
  }

  values(): Readonly<Record<string, string>> {
    return this._values;
  }

  getItem(key: string): string | null {
    const value = fetchFromObject(this.values(), key);
    return typeof value === 'string' && value ? value : null;
  }
}

export class TelegramMiniAppPlatform extends WebPlatform {
  storage = new TelegramMiniAppStorage();
  id(): PlatformId {
    return PlatformId.WebTelegramMiniApp;
  }

  share(payload: {
    url?: string;
    title?: string;
    text?: string;
  }): Promise<void> {
    const textWithTitle = [payload.title, payload.text]
      .filter((x) => x)
      .join(`\n\n`);
    const encodedText = textWithTitle ? encodeURIComponent(textWithTitle) : '';
    const encodedUrl = payload.url ? encodeURIComponent(payload.url) : '';

    const telegramShareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
    const link = this.document.createElement('a');
    link.setAttribute('href', telegramShareUrl);
    link.target = '_blank';
    this.document.body.appendChild(link); // Required for FF
    link.click();
    return Promise.resolve();
  }

  downloadFile(payload: { url: string; filename: string }): Promise<void> {
    if (!webApp.isVersionAtLeast('8.0')) {
      return Promise.reject(new Error('Please update your Telegram'));
    }
    return new Promise((resolve) => {
      webApp.downloadFile(
        { url: payload.url, file_name: payload.filename },
        () => {
          resolve();
        },
      );
    });
  }

  language(): Promise<string> {
    return Promise.resolve(this.window.navigator.language);
  }

  payload(): Record<string, unknown> {
    // webApp.initData доступна только в момент первой загрузки страницы, при перезагрузке она не подставляется
    return this.storage.getItem('telegram_init_data')
      ? { init_data: this.storage.getItem('telegram_init_data') }
      : {};
  }

  override async boot(): Promise<this> {
    await super.boot();
    this.postman.incomingMessage$.subscribe((message) => {
      if (isType(BffToClientType.TelegramMiniAppGetGeolocation)(message)) {
        webApp.LocationManager.init(() => {
          if (!webApp.LocationManager.isLocationAvailable) {
            this.postman.outcomingMessage$.next(
              createErrorMessage(message.target, {
                message: 'Location is not available',
              }),
            );
            return;
          }
          // getLocation не вызывает ошибку, поэтому нужно проверять ситуацию, когда доступ запрещен
          const botPermissionsSubscription = timer(0, 100).subscribe(() => {
            if (
              webApp.LocationManager.isAccessRequested &&
              !webApp.LocationManager.isAccessGranted
            ) {
              botPermissionsSubscription.unsubscribe();
              this.postman.outcomingMessage$.next(
                createErrorMessage(message.target, {
                  message: 'Location access in bot denied',
                }),
              );
            }
          });
          webApp.LocationManager.getLocation((data: LocationData | null) => {
            botPermissionsSubscription.unsubscribe();
            if (data) {
              this.postman.outcomingMessage$.next(
                createTelegramMiniAppGetGeolocationSuccessMessage(
                  message.target,
                  data,
                ),
              );
            }
          });
        });
        return;
      }
      if (isType(BffToClientType.TelegramMiniAppShare)(message)) {
        this.runPlatformAction(message.target, () =>
          this.share(message.payload),
        );
        return;
      }
      if (isType(BffToClientType.EnablePrivacyMode)(message)) {
        this.runPlatformAction(message.target, () => this.enablePrivacyMode());
        return;
      }
      if (isType(BffToClientType.DisablePrivacyMode)(message)) {
        this.runPlatformAction(message.target, () => this.disablePrivacyMode());
        return;
      }
      if (isType(BffToClientType.TelegramMiniAppDownloadFile)(message)) {
        this.runPlatformAction(message.target, () =>
          this.downloadFile(message.payload),
        );
        return;
      }
      if (isType(BffToClientType.TelegramMiniAppRequestContact)(message)) {
        this.requestContact(message);
        return;
      }
    });
    await loadScript(
      this.document,
      'https://telegram.org/js/telegram-web-app.js?59',
    );
    webApp = this.window.Telegram.WebApp;
    await this.storage.boot();
    if (webApp.initData !== 'query_id') {
      this.storage.setItem('telegram_init_data', webApp.initData);
    }
    // Safe area не тестировалась, но в теории должно работать, возможно нужно убрать -content
    this.document.documentElement.style.setProperty(
      `--safe-area-inset-top`,
      `var(--tg-content-safe-area-inset-top)`,
    );
    this.document.documentElement.style.setProperty(
      `--safe-area-inset-right`,
      `var(--tg-content-safe-area-inset-right)`,
    );
    this.document.documentElement.style.setProperty(
      `--safe-area-inset-bottom`,
      `var(--tg-content-safe-area-inset-bottom)`,
    );
    this.document.documentElement.style.setProperty(
      `--safe-area-inset-left`,
      `var(--tg-content-safe-area-inset-left)`,
    );
    return this;
  }

  requestContact(message: TelegramMiniAppRequestContactMessage) {
    const webView = this.window.Telegram.WebView;
    const handler: TelegramWebViewEventHandler = (type, payload) => {
      if (type === 'custom_method_invoked' && payload?.result) {
        try {
          const contact = new URLSearchParams(
            decodeURIComponent(payload.result),
          ).get('contact');
          if (contact) {
            const contactObject = JSON.parse(contact) as TelegramContact;
            webView.offEvent('custom_method_invoked', handler); // Разово получаем данные метода и отписываемся
            this.postman.outcomingMessage$.next(
              createTelegramMiniAppRequestContactActionSuccessMessage(
                message.target,
                contactObject,
              ),
            );
          }
        } catch (e) {
          console.log(e);
        }
      }
    };
    // Неофициальный способ, но иначе придется подключать бота
    webView.onEvent('custom_method_invoked', handler);
    webApp.requestContact((sent: boolean) => {
      if (!sent) {
        // Пользователь не предоставил доступ, отписка от события
        webView.offEvent('custom_method_invoked', handler);
        this.postman.outcomingMessage$.next(
          createTelegramMiniAppRequestContactActionCancelMessage(
            message.target,
          ),
        );
      }
    });
  }

  override storageValues(): Record<string, string> {
    return this.storage.values();
  }

  override openExternalLink(url: string) {
    webApp.openLink(url);
  }
}
