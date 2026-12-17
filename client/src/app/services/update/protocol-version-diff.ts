/**
 * Насколько версия протокола клиента отличается от версии протокола BFF.
 * От этого зависит, насколько срочно нужно обновлять клиент.
 */
export enum ProtocolVersionDiff {
  /** Версии совпадают — клиент полностью понимает сервер. */
  Equal = 'equal',
  /**
   * Совместимое отличие (patch, либо minor при major > 0).
   * Клиент работает, но может не поддерживать что-то новое — обновляемся в фоне.
   */
  Compatible = 'compatible',
  /**
   * Ломающее отличие (major, либо minor при major = 0, как в npm `^0.Y.Z`).
   * Клиент с таким сервером не заработает — обновление обязательно.
   */
  Breaking = 'breaking',
}

interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
}

/** Разбирает строку `1.2.3` (суффикс `-beta.1` и т.п. отбрасывается). */
function parseVersion(version: string): ParsedVersion | undefined {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version.trim());
  if (!match) {
    return undefined;
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

/**
 * Сравнивает версии протокола клиента и сервера по правилам npm:
 * пока major = 0, смена minor считается ломающей (`^0.14.0` не принимает `0.15.0`).
 * Направление не важно: и более новый, и более старый сервер дают один и тот же результат.
 * Нераспознанная версия считается ломающим отличием — безопаснее обновиться.
 */
export function compareProtocolVersions(
  clientVersion: string,
  serverVersion: string,
): ProtocolVersionDiff {
  if (clientVersion === serverVersion) {
    return ProtocolVersionDiff.Equal;
  }
  const client = parseVersion(clientVersion);
  const server = parseVersion(serverVersion);
  if (!client || !server) {
    return ProtocolVersionDiff.Breaking;
  }
  if (client.major !== server.major) {
    return ProtocolVersionDiff.Breaking;
  }
  if (client.major === 0 && client.minor !== server.minor) {
    return ProtocolVersionDiff.Breaking;
  }
  return ProtocolVersionDiff.Compatible;
}
