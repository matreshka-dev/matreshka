import { clientBffProtocolVersion } from '../../client-bff-protocol-version';
import {
  compareProtocolVersions,
  ProtocolVersionDiff,
} from './protocol-version-diff';

export const UPDATE_LOG_PREFIX = '[ClientUpdate]';

/**
 * Обновление клиента. Конкретная реализация зависит от платформы
 * и подключается через `platformProviders` в `platforms/targets/<платформа>`:
 * - браузер и мини-приложения — Service Worker (`SwUpdateService`);
 * - iOS и Android — нативный OTA-плагин (`NativeUpdateService`);
 * - dev-режим — только сообщение (`DevUpdateService`).
 *
 * `Platform` сообщает сюда два момента: пришёл handshake от BFF
 * и settings из него применены. Что делать дальше — решает реализация.
 */
export abstract class UpdateService {
  /**
   * BFF прислал handshake. Сравниваем версии протокола и, если они
   * отличаются, запускаем обновление.
   * @returns насколько версии отличаются; при `Breaking` settings применять нельзя
   */
  onHandshake(serverProtocolVersion: string): ProtocolVersionDiff {
    const diff = compareProtocolVersions(
      clientBffProtocolVersion,
      serverProtocolVersion,
    );
    if (diff !== ProtocolVersionDiff.Equal) {
      console.log(`${UPDATE_LOG_PREFIX} protocol version differs`, {
        client: clientBffProtocolVersion,
        server: serverProtocolVersion,
        diff,
      });
      this.onProtocolMismatch(diff, serverProtocolVersion);
    }
    return diff;
  }

  /**
   * Settings от BFF применены — клиент работоспособен.
   * Здесь можно спокойно (не мешая запуску) поискать свежую сборку.
   */
  onSettingsApplied(_serverProtocolVersion: string): void {}

  /** Плановая проверка обновлений при старте (браузер). */
  checkForUpdate(): void {}

  /** Версии протокола отличаются (`Compatible` или `Breaking`). */
  protected abstract onProtocolMismatch(
    diff: ProtocolVersionDiff,
    serverProtocolVersion: string,
  ): void;
}
