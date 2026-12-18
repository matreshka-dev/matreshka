import { PlatformId } from '@matreshka/client-bff-protocol/enums/platform-id';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import { type MaxMiniAppRequestContactMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/max-mini-app/max-mini-app-request-contact-message';
import { createMaxMiniAppRequestContactActionSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/max-mini-app/max-mini-app-request-contact-action-success-message';
import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { loadScript } from '../../../utils/load-script';
import { WebPlatform } from '../../base/web-platform';
import { BrowserStorage } from '../../utils/browser-storage';

/** Используемая часть MAX Bridge (https://dev.max.ru/docs/webapps/bridge). */
interface MaxWebApp {
  initData: string;
  requestContact(): Promise<{ phone: string }>;
  openLink(url: string): void;
}

declare global {
  interface Window {
    WebApp?: MaxWebApp;
  }
}

let webApp: MaxWebApp;

export class MaxMiniAppPlatform extends WebPlatform {
  storage = new BrowserStorage();
  id(): PlatformId {
    return PlatformId.WebMaxMiniApp;
  }

  language(): Promise<string> {
    return Promise.resolve(this.window.navigator.language);
  }

  payload(): Record<string, unknown> {
    // webApp.initData доступна только в момент первой загрузки страницы, при перезагрузке она не подставляется
    return this.storage.getItem('max_init_data');
  }

  override async boot(): Promise<this> {
    await super.boot();
    this.postman.incomingMessage$.subscribe((message) => {
      if (isType(BffToClientType.EnablePrivacyMode)(message)) {
        this.runPlatformAction(message.target, () => this.enablePrivacyMode());
        return;
      }
      if (isType(BffToClientType.DisablePrivacyMode)(message)) {
        this.runPlatformAction(message.target, () => this.disablePrivacyMode());
        return;
      }
      if (isType(BffToClientType.MaxMiniAppRequestContact)(message)) {
        void this.requestContact(message);
        return;
      }
    });
    await this.storage.boot();
    await loadScript(this.document, 'https://st.max.ru/js/max-web-app.js');
    if (!this.window.WebApp) {
      throw new Error('MAX WebApp is not available');
    }
    webApp = this.window.WebApp;
    if (webApp.initData.includes('auth_date=')) {
      // При перезагрузке в хэше есть только параметр hash=...
      this.storage.setItem('max_init_data', webApp.initData);
    }
    return this;
  }

  async requestContact(message: MaxMiniAppRequestContactMessage) {
    const response = await webApp.requestContact();
    this.postman.outcomingMessage$.next(
      createMaxMiniAppRequestContactActionSuccessMessage(
        message.target,
        response,
      ),
    );
  }

  override storageValues(): Record<string, string> {
    return this.storage.values();
  }

  override openExternalLink(url: string) {
    webApp.openLink(url);
  }
}
