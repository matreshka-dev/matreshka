import { inject, Injectable } from '@angular/core';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { filter, firstValueFrom } from 'rxjs';
import { clientBffProtocolVersion } from '../../client-bff-protocol-version';
import { WINDOW } from '../../tokens/window';
import { ProtocolVersionDiff } from './protocol-version-diff';
import { UPDATE_LOG_PREFIX, UpdateService } from './update.service';

const PROTOCOL_VERSION_MISMATCH_ALERT =
  'Версия протокола приложения не совпадает с сервером, а обновление клиента недоступно. ' +
  `Клиент: ${clientBffProtocolVersion}. Обновите страницу вручную или обратитесь к администратору.`;

/**
 * Обновление для браузера и мини-приложений через Angular Service Worker:
 * SW сам скачивает новую сборку с сервера, а мы перезагружаем страницу,
 * когда она готова.
 */
@Injectable()
export class SwUpdateService extends UpdateService {
  private readonly updates = inject(SwUpdate);
  private readonly window = inject(WINDOW);

  constructor() {
    super();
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

  override checkForUpdate(): void {
    if (this.updates.isEnabled) {
      void this.updates.checkForUpdate();
    }
  }

  /**
   * Совместимое отличие — просто просим SW проверить обновление (клиент работает дальше).
   * Ломающее — ждём новую сборку от SW; если её нет, сообщаем пользователю.
   */
  protected override onProtocolMismatch(
    diff: ProtocolVersionDiff,
    serverProtocolVersion: string,
  ): void {
    if (diff === ProtocolVersionDiff.Compatible) {
      this.checkForUpdate();
      return;
    }
    void this.waitForBreakingUpdate(serverProtocolVersion);
  }

  private async waitForBreakingUpdate(
    serverProtocolVersion: string,
  ): Promise<void> {
    const alertText = `${PROTOCOL_VERSION_MISMATCH_ALERT} Сервер: ${serverProtocolVersion}.`;
    if (!this.updates.isEnabled) {
      console.log(`${UPDATE_LOG_PREFIX} SW disabled → alert`);
      this.window.alert(alertText);
      return;
    }

    const updateAvailable = await this.updates.checkForUpdate();
    if (!updateAvailable) {
      console.log(`${UPDATE_LOG_PREFIX} no SW update available → alert`);
      this.window.alert(alertText);
      return;
    }

    // VERSION_READY перезагрузит страницу в подписке из конструктора.
    const evt = await firstValueFrom(
      this.updates.versionUpdates.pipe(
        filter(
          (event): event is VersionEvent =>
            event.type === 'VERSION_READY' ||
            event.type === 'VERSION_INSTALLATION_FAILED',
        ),
      ),
    );
    if (evt.type === 'VERSION_INSTALLATION_FAILED') {
      this.window.alert(alertText);
    }
  }
}
