import { registerPlugin } from '@capacitor/core';
/** Нативное обновление клиента «по воздуху» (только iOS / Android). */
const ClientUpdate = registerPlugin('ClientUpdate', {
    web: () => import('./web.js').then((m) => new m.ClientUpdateWeb()),
});
export * from './definitions.js';
export { ClientUpdate };
