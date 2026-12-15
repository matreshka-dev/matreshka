# Mobile client OTA (protocolVersion)

**OTA** (Over-The-Air) — обновление web-бандла клиента «по воздуху»: без новой сборки из App Store / Google Play, прямо на устройстве.

На Capacitor iOS/Android bundled web-клиент в store — **bootstrap**: подключиться к BFF, прочитать `protocolVersion` в handshake и при mismatch подтянуть совместимый бандл с npm. Актуальный UI живёт в OTA-снимке на диске, пока не выйдет новый бинарник приложения.

Browser / PWA обновляется через Service Worker (см. handshake в [`protocol.md`](protocol.md)).

## Зачем

Версии `@matreshka/bff` и `@matreshka/client-*` не обязаны совпадать; в рантайме сверяется только строка контракта `@matreshka/client-bff-protocol` (`protocolVersion`). Store-сборка клиента может отставать от BFF. OTA подтягивает `@matreshka/client-ios` или `@matreshka/client-android` с dist-tag `client-bff-protocol-<ver>` — ту же схему, что и ручная установка в [Обновление пакетов](../getting-started/updating.md).

## Handshake и mismatch

1. Клиент шлёт handshake со своим `protocolVersion`.
2. BFF отвечает handshake со своим `protocolVersion` (из своей копии protocol-пакета). BFF версию клиента **не** проверяет.
3. Клиент сравнивает строки. При равенстве — применяет settings. При **mismatch**:
   - **iOS / Android (Capacitor):** JS вызывает `ClientUpdate.updateToProtocolVersion({ protocolVersion })`; весь OTA — в нативном плагине `@matreshka/capacitor-client-update`;
   - **PWA:** `SwUpdate.checkForUpdate()` / reload или alert;
   - **dev / без SW:** `window.alert`.

Точка входа: `UpdateService.handleProtocolVersionMismatch` ← `Platform` на BFF handshake.

## Cap: config.json в bootstrap

Production Angular **не** копирует `assets/config.json` в dist (`ignore` в `angular.json`), чтобы конфиг не попал в npm-пакет `@matreshka/client-*`.

Для статичной Cap-сборки — `npm run build:<platform>`: `ng build` + inject config:

```bash
npm run build:ios       # или build:android
npx cap run ios         # или android
```

Источник: `client/src/assets/config.json` → `dist/matreshka/browser/assets/config.json`. Публикация npm по-прежнему без inject.

Подробнее: [Сборка и запуск Android / iOS](../getting-started/mobile-build-and-run.md), [client/README.md](../../client/README.md).

## OTA (native plugin)

Плагин: [`client/plugins/client-update`](../../client/plugins/client-update) (`@matreshka/capacitor-client-update`).

JS передаёт только целевую `protocolVersion`. Нативный код (iOS Swift / Android Java):

1. **Resolve:** `GET https://registry.npmjs.org/@matreshka%2fclient-{ios|android}/client-bff-protocol-<protocolVersion>` → `version` + `dist.tarball`.
2. Прочитать текущий `assets/config.json` из активного web root (filesystem snapshot или android assets `public/`).
3. **Download** `.tgz`.
4. **Unpack:** gunzip + ustar → snapshot dir (срезать `package/`); config из пакета не брать.
   - iOS: `Library/NoCloud/ionic_built_snapshots/client-ios-<pkgVersion>/`
   - Android: `filesDir/ionic_built_snapshots/client-android-<pkgVersion>/`
5. Записать сохранённый `assets/config.json`.
6. `setServerBasePath` + persist + reload WebView.
7. Удалить остальные каталоги в `ionic_built_snapshots/` — на диске остаётся только только что активированный snapshot.
8. Ошибки — **бесконечный retry** с exponential backoff, без alert. Очистку старых снимков делаем только после успешного switch.

```mermaid
sequenceDiagram
  participant JS as UpdateService
  participant Plugin as CapClientUpdate
  participant Npm as registry.npmjs.org
  JS->>JS: compare protocolVersion
  alt mismatch on iOS or Android
    JS->>Plugin: updateToProtocolVersion
    loop until success
      Plugin->>Npm: resolve dist-tag + download tgz
      Plugin->>Plugin: unpack snapshot preserve config
      Plugin->>Plugin: setServerBasePath persist reload
    end
  else mismatch elsewhere
    JS->>JS: alert or SW
  end
```

## Жизненный цикл web root

Bundle web assets (Cap `public/`) **read-only**. OTA пишет только в writable app storage.

### Сразу после скачивания

Asset handler переключается на snapshot; reload грузит уже новый бандл с matching `protocolVersion`.

### Cold start того же бинарника

Cap восстанавливает persisted `serverBasePath` до загрузки WebView (iOS — через `ionic_built_snapshots/<lastPathComponent>`; Android — полный absolute path из SharedPreferences). Повторное скачивание не нужно, пока BFF на том же контракте.

### Новый бинарник из магазина

Смена version name/code: Cap **обнуляет** persisted path. Стартует снова bundled bootstrap из store. При mismatch OTA повторяется; `config.json` снова из bundled assets (после inject при сборке).

Так store-релиз не тащит старый web поверх нового native/плагинов.

## Связанные документы

- [Протокол / handshake](protocol.md)
- [Политика версий](../reference/versioning.md)
- [Обновление пакетов](../getting-started/updating.md)
- [Клиент из npm](../getting-started/client-from-npm.md)
