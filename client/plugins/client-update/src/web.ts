import { WebPlugin } from '@capacitor/core';
import type { DownloadResult } from './definitions.js';

/** В браузере обновлением занимается Service Worker, а не этот плагин. */
export class ClientUpdateWeb extends WebPlugin {
  async download(): Promise<DownloadResult> {
    throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
  }

  async applyNow(): Promise<void> {
    throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
  }

  async applyOnNextLaunch(): Promise<void> {
    throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
  }

  async markReady(): Promise<void> {
    throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
  }
}
