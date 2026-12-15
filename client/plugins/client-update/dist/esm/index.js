import { registerPlugin } from '@capacitor/core';

const ClientUpdate = registerPlugin('ClientUpdate', {
  web: () =>
    import('./web.js').then((m) => new m.ClientUpdateWeb()),
});

export { ClientUpdate };
