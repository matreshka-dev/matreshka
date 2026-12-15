import { WebPlugin } from '@capacitor/core';

export class ClientUpdateWeb extends WebPlugin {
  async updateToProtocolVersion() {
    throw this.unimplemented('ClientUpdate is only available on iOS/Android.');
  }
}
