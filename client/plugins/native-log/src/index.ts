import { registerPlugin } from '@capacitor/core';
import type { NativeLogPlugin } from './definitions.js';

/** Проброс логов нативных плагинов в JS-консоль. */
const NativeLog = registerPlugin<NativeLogPlugin>('NativeLog', {
  web: () => import('./web.js').then((m) => new m.NativeLogWeb()),
});

export * from './definitions.js';
export { NativeLog };
