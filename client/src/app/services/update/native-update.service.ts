import { Injectable } from '@angular/core';
import {
  ClientUpdate,
  type ClientUpdateEvent,
  ClientUpdateEventType,
  DownloadStatus,
} from '@matreshka/capacitor-client-update';
import { version as clientVersion } from '../../version';
import { ProtocolVersionDiff } from './protocol-version-diff';
import { UPDATE_LOG_PREFIX, UpdateService } from './update.service';

/** Когда включать скачанное обновление. */
export enum UpdateApplyMode {
  /** Сразу перезагрузить WebView с новым бандлом. */
  Now = 'now',
  /** При следующем холодном старте приложения — текущую сессию не прерываем. */
  NextLaunch = 'next-launch',
}

/**
 * Через сколько после применения settings искать необязательное обновление:
 * запуск приложения важнее.
 */
const OPTIONAL_UPDATE_DELAY_MS = 5_000;

/**
 * Обновление «по воздуху» для iOS и Android.
 *
 * Новые сборки клиента лежат в npm (`@matreshka/client-ios` / `-android`) под
 * dist-tag `client-bff-protocol-<версия протокола>`. Скачивает и проверяет их
 * нативный плагин `ClientUpdate`, а здесь решаем, когда их включать:
 *
 * - **ломающее** отличие протокола — без обновления приложение не работает:
 *   натив повторяет скачивание до успеха, готовый бандл включаем сразу;
 * - **совместимое** отличие или **совпадение** — приложение работает,
 *   после запуска в фоне ищем свежую сборку; при неудаче — до следующего запуска.
 *
 * Новый бандл сначала временный: основным его делает `markReady`, который
 * вызывается только после того, как бандл получил settings от BFF.
 */
@Injectable()
export class NativeUpdateService extends UpdateService {
  private criticalUpdateStarted = false;
  private optionalUpdateScheduled = false;

  constructor() {
    super();
    void ClientUpdate.addListener('updateEvent', (event) =>
      this.logEvent(event),
    );
  }

  protected override onProtocolMismatch(
    diff: ProtocolVersionDiff,
    serverProtocolVersion: string,
  ): void {
    // Совместимое отличие обновляем в фоне после запуска (см. onSettingsApplied).
    if (diff !== ProtocolVersionDiff.Breaking || this.criticalUpdateStarted) {
      return;
    }
    // Handshake повторяется при каждом переподключении — запускаем один раз.
    this.criticalUpdateStarted = true;
    void this.update(serverProtocolVersion, true);
  }

  override onSettingsApplied(serverProtocolVersion: string): void {
    // Бандл получил settings — он рабочий, делаем его основным.
    ClientUpdate.markReady().catch((error: unknown) =>
      console.error(`${UPDATE_LOG_PREFIX} markReady failed`, error),
    );

    if (this.optionalUpdateScheduled) {
      return;
    }
    this.optionalUpdateScheduled = true;
    setTimeout(
      () => void this.update(serverProtocolVersion, false),
      OPTIONAL_UPDATE_DELAY_MS,
    );
  }

  /**
   * Стратегия: когда включать скачанное обновление.
   * Сейчас фиксированная; позже её сможет присылать BFF.
   */
  protected chooseApplyMode(critical: boolean): UpdateApplyMode {
    return critical ? UpdateApplyMode.Now : UpdateApplyMode.NextLaunch;
  }

  private async update(
    serverProtocolVersion: string,
    critical: boolean,
  ): Promise<void> {
    console.log(`${UPDATE_LOG_PREFIX} download`, {
      protocolVersion: serverProtocolVersion,
      currentClientVersion: clientVersion,
      critical,
    });
    try {
      const result = await ClientUpdate.download({
        protocolVersion: serverProtocolVersion,
        currentClientVersion: clientVersion,
        critical,
      });
      if (result.status !== DownloadStatus.Ready) {
        return;
      }
      const mode = this.chooseApplyMode(critical);
      console.log(`${UPDATE_LOG_PREFIX} apply ${result.version}: ${mode}`);
      if (mode === UpdateApplyMode.Now) {
        await ClientUpdate.applyNow();
      } else {
        await ClientUpdate.applyOnNextLaunch();
      }
    } catch (error) {
      // Код ошибки (ClientUpdateErrorCode) — в error.code.
      console.error(`${UPDATE_LOG_PREFIX} update failed`, error);
    }
  }

  private logEvent(event: ClientUpdateEvent): void {
    if (event.type === ClientUpdateEventType.VersionInstallationFailed) {
      console.warn(`${UPDATE_LOG_PREFIX} ${event.type}`, event);
      return;
    }
    console.log(`${UPDATE_LOG_PREFIX} ${event.type}`, event);
  }
}
