import { WebPlugin } from '@capacitor/core';
import type { DownloadResult } from './definitions.js';
/** В браузере обновлением занимается Service Worker, а не этот плагин. */
export declare class ClientUpdateWeb extends WebPlugin {
    download(): Promise<DownloadResult>;
    applyNow(): Promise<void>;
    applyOnNextLaunch(): Promise<void>;
    markReady(): Promise<void>;
}
