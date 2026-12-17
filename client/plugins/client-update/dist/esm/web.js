import { WebPlugin } from '@capacitor/core';
/** В браузере обновлением занимается Service Worker, а не этот плагин. */
export class ClientUpdateWeb extends WebPlugin {
    async download() {
        throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
    }
    async applyNow() {
        throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
    }
    async applyOnNextLaunch() {
        throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
    }
    async markReady() {
        throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
    }
}
