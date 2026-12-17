# Сборка и запуск Android / iOS

**Цель:** собрать Angular-клиент под мобильную платформу, синхронизировать Capacitor и запустить в эмуляторе/симуляторе (или на устройстве), в том числе с live reload.

**Предпосылки:** из корня репозитория уже сделаны `npm install` и при необходимости `npm run build` пакетов; установлены Android Studio / Xcode. Capacitor 9: Node 24+, для iOS — Xcode 27+ и deployment iOS 16+, для Android — JDK 21.

Все команды ниже — из каталога `client/`.

## Обычный запуск (статичный бандл)

Angular кладёт web-ассеты в `dist/matreshka/browser` (`webDir` в Capacitor). Нужна конфигурация платформы — иначе по умолчанию соберётся `browser`.

Production Angular **не** кладёт `assets/config.json` в dist (чтобы он не попал в npm-пакет `@matreshka/client-*`). Скрипты `npm run build:<platform>` делают `ng build` и inject `src/assets/config.json` в dist.

### iOS

```bash
npm run build:ios
npx cap run ios
```

`build:ios` = `ng build --configuration=ios,production` + inject config. Затем `cap run` делает `sync`, собирает и ставит приложение. Открыть в Xcode: `npx cap open ios`.

Для отладки без минификации: `--configuration=ios,development` (в development `config.json` уже входит в assets; inject не нужен).

Собранное приложение само обновляет web-часть из npm «по воздуху» (OTA): обязательно — при ломающем отличии `protocolVersion` от BFF, в фоне — при совместимом отличии или выходе новой сборки клиента. Как это работает и как диагностировать — [mobile-client-ota](../architecture/mobile-client-ota.md). Нативные логи OTA видны в JS-консоли WebView с префиксом `[ClientUpdate:native]`.

После правки TS-части плагинов в `client/plugins/*` пересоберите их: `npm run build --prefix plugins/client-update` (и `plugins/native-log`).

### Android

```bash
npm run build:android
npx cap run android
```

Открыть в Android Studio: `npx cap open android`. JDK 21: например `export JAVA_HOME="$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home"`.

### Только sync без запуска

```bash
npm run build:ios       # или build:android
npx cap sync ios        # или android
```

`--no-sync` у `cap run` отключает sync, если native уже актуален.

## Live reload (ng serve + WebView)

WebView грузит живой dev-server вместо файлов из `dist`. Правки в Angular подхватываются без полной нативной пересборки.

### 1. Dev-server под платформу

Без `--configuration=ios|android` `ng serve` по умолчанию собирает **browser** — в Cap WebView это неверная платформа (нет native plugins / другой `applicationId`).

```bash
npx ng serve --configuration=ios
# или
npx ng serve --configuration=android
```

Порт по умолчанию — `4200`, host уже `0.0.0.0` (доступ с устройства в LAN).

### 2. Запуск native с URL

Capacitor 9: один флаг `--url` (вместо старых `-l` / `--host` / `--port`).

**Симулятор iOS** (часто достаточно localhost):

```bash
npx cap run ios --url http://localhost:4200
```

**Эмулятор Android / реальное устройство** — IP Mac в той же сети:

```bash
npx cap run ios --url http://192.168.x.x:4200
npx cap run android --url http://192.168.x.x:4200
```

Узнать IP: `ipconfig getifaddr en0` (или другой интерфейс).

### Когда live reload недостаточно

После смены native-кода, плагинов, Podfile / Gradle — `npm run build:ios` / `build:android` + `cap sync` / `cap run` без `--url`. BLE на iOS Simulator не работает — только устройство.

## `applicationId` на мобильных

В handshake клиент передаёт `applicationId`. BFF и прикладной код часто фильтруют по нему маршруты, client settings, CORS, gateway `applicationIds` и т.п.

| Среда             | Откуда берётся `applicationId`                                | Типичное значение                                              |
| ----------------- | ------------------------------------------------------------- | -------------------------------------------------------------- |
| Browser           | `window.location.host`                                        | `localhost:4200`                                               |
| Cap iOS / Android | Capacitor `App.getInfo().id` (= `appId` в `capacitor.config`) | **`tmp.matreshka`** (значение по умолчанию в этом репозитории) |

Это **не** `localhost:4200` и не URL live reload. Если приложение или BFF проверяет / фильтрует по `applicationId`, в allowlist нужно явно добавить Cap `appId` (по умолчанию `tmp.matreshka`), иначе типичный симптом — белый экран или «нет страницы» после успешного старта WebView. При смене `appId` в `capacitor.config.ts` обновляйте и native-проекты (`cap sync`), и списки на стороне BFF.

## Конфиг transport

Источник: `client/src/assets/config.json` (пример — `config.ws.example.json`). Для статичного Cap он попадает в приложение через `npm run build:ios` / `build:android` (inject после Angular build). С эмулятора/устройства `127.0.0.1` — это само устройство; URL BFF указывайте на IP Mac или доступный хост.

## См. также

- [Локальная настройка](local-setup.md) — браузерный `ng serve` и `config.json`
- [client/README.md](../../client/README.md) — список платформенных конфигураций Angular и `build:<platform>`
