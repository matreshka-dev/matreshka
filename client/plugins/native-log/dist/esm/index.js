import { registerPlugin } from '@capacitor/core';
/** Проброс логов нативных плагинов в JS-консоль. */
const NativeLog = registerPlugin('NativeLog', {
    web: () => import('./web.js').then((m) => new m.NativeLogWeb()),
});
export * from './definitions.js';
export { NativeLog };
