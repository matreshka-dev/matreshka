import { inject, Injectable, isDevMode } from '@angular/core';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Capacitor } from '@capacitor/core';
import { ClientUpdate } from '@matreshka/capacitor-client-update';
import { filter, firstValueFrom } from 'rxjs';
import { clientBffProtocolVersion } from '../client-bff-protocol-version';
import { WINDOW } from '../tokens/window';

const LOG_PREFIX = '[ClientUpdate]';

const PROTOCOL_VERSION_MISMATCH_ALERT =
  'Версия протокола приложения не совпадает с сервером, а обновление клиента недоступно. ' +
  `Клиент: ${clientBffProtocolVersion}. Обновите страницу вручную или обратитесь к администратору.`;

@Injectable({
  providedIn: 'root',
})
export class UpdateService {
  private updates = inject(SwUpdate);
  private window = inject(WINDOW);

  constructor() {
    this.updates.versionUpdates.subscribe((evt) => {
      switch (evt.type) {
        case 'VERSION_DETECTED':
          console.log(`Downloading new app version: ${evt.version.hash}`);
          break;
        case 'VERSION_READY':
          console.log(`Current app version: ${evt.currentVersion.hash}`);
          console.log(
            `New app version ready for use: ${evt.latestVersion.hash}`,
          );
          this.window.location.reload();
          break;
        case 'VERSION_INSTALLATION_FAILED':
          console.log(
            `Failed to install app version '${evt.version.hash}': ${evt.error}`,
          );
          break;
      }
    });
  }

  checkForUpdate() {
    if (!isDevMode()) {
      void this.updates.checkForUpdate();
    }
  }

  /**
   * Несовпадение protocolVersion в handshake:
   * iOS/Android — native OTA; иначе SW или alert.
   */
  async handleProtocolVersionMismatch(
    serverProtocolVersion: string,
  ): Promise<void> {
    const platform = Capacitor.getPlatform();
    console.log(`${LOG_PREFIX} protocol mismatch detected`, {
      client: clientBffProtocolVersion,
      server: serverProtocolVersion,
      platform,
      isDevMode: isDevMode(),
    });

    if (isDevMode()) {
      console.log(`${LOG_PREFIX} dev mode → alert (no OTA)`);
      this.window.alert(
        `${PROTOCOL_VERSION_MISMATCH_ALERT} Сервер: ${serverProtocolVersion}.`,
      );
      return;
    }

    if (platform === 'ios' || platform === 'android') {
      console.log(
        `${LOG_PREFIX} calling native ClientUpdate.updateToProtocolVersion`,
        { protocolVersion: serverProtocolVersion, platform },
      );
      try {
        await ClientUpdate.updateToProtocolVersion({
          protocolVersion: serverProtocolVersion,
        });
        console.log(
          `${LOG_PREFIX} native updateToProtocolVersion resolved (reload may already have started)`,
        );
      } catch (error) {
        console.error(
          `${LOG_PREFIX} native updateToProtocolVersion rejected`,
          error,
        );
        throw error;
      }
      return;
    }

    if (!this.updates.isEnabled) {
      console.log(`${LOG_PREFIX} SW disabled → alert`);
      this.window.alert(
        `${PROTOCOL_VERSION_MISMATCH_ALERT} Сервер: ${serverProtocolVersion}.`,
      );
      return;
    }

    console.log(`${LOG_PREFIX} checking Service Worker update`);
    const updateAvailable = await this.updates.checkForUpdate();
    if (!updateAvailable) {
      console.log(`${LOG_PREFIX} no SW update available → alert`);
      this.window.alert(
        `${PROTOCOL_VERSION_MISMATCH_ALERT} Сервер: ${serverProtocolVersion}.`,
      );
      return;
    }

    console.log(`${LOG_PREFIX} waiting for SW VERSION_READY / FAILED`);
    const evt = await firstValueFrom(
      this.updates.versionUpdates.pipe(
        filter(
          (event): event is VersionEvent =>
            event.type === 'VERSION_READY' ||
            event.type === 'VERSION_INSTALLATION_FAILED',
        ),
      ),
    );
    console.log(`${LOG_PREFIX} SW event`, evt.type);
    if (evt.type === 'VERSION_INSTALLATION_FAILED') {
      this.window.alert(
        `${PROTOCOL_VERSION_MISMATCH_ALERT} Сервер: ${serverProtocolVersion}.`,
      );
    }
  }
}
