import { registerPlugin } from '@capacitor/core';
import type { ClientUpdatePlugin } from './definitions.js';

/** Нативное обновление клиента «по воздуху» (только iOS / Android). */
const ClientUpdate = registerPlugin<ClientUpdatePlugin>('ClientUpdate', {
  web: () => import('./web.js').then((m) => new m.ClientUpdateWeb()),
});

export * from './definitions.js';
export { ClientUpdate };
