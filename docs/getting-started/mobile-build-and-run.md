# Сборка и запуск Android / iOS

**Цель:** собрать Angular-клиент под мобильную платформу, синхронизировать Capacitor и запустить в эмуляторе/симуляторе (или на устройстве), в том числе с live reload.

**Предпосылки:** из корня репозитория уже сделаны `npm install` и при необходимости `npm run build` пакетов; установлены Android Studio / Xcode. Capacitor 9: Node 24+, для iOS — Xcode 27+ и deployment iOS 16+, для Android — JDK 21.

Все команды ниже — из каталога `client/`.

## Обычный запуск (статичный бандл)

Angular кладёт web-ассеты в `dist/matreshka/browser` (`webDir` в Capacitor). Нужна конфигурация платформы — иначе по умолчанию соберётся `browser`.

### iOS

```bash
npx ng build --configuration=ios,production
npx cap run ios
```

`cap run` сам делает `sync`, затем собирает и ставит приложение. Открыть проект в Xcode: `npx cap open ios`.

Для отладки без минификации: `--configuration=ios,development`.

### Android

```bash
npx ng build --configuration=android,production
npx cap run android
```

Открыть в Android Studio: `npx cap open android`. JDK 21: например `export JAVA_HOME="$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home"`.

### Только sync без запуска

```bash
npx ng build --configuration=ios,production   # или android,production
npx cap sync ios                              # или android
```

`--no-sync` у `cap run` отключает sync, если native уже актуален.

## Live reload (ng serve + WebView)

WebView грузит живой dev-server вместо файлов из `dist`. Правки в Angular подхватываются без полной нативной пересборки.

### 1. Dev-server под платформу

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

После смены native-кода, плагинов, Podfile / Gradle — обычный `ng build` + `cap sync` / `cap run` без `--url`. BLE на iOS Simulator не работает — только устройство.

## Конфиг transport

Как в браузере: `client/src/assets/config.json` (пример — `config.ws.example.json`). С эмулятора/устройства `127.0.0.1` — это само устройство; URL BFF указывайте на IP Mac или доступный хост.

## См. также

- [Локальная настройка](local-setup.md) — браузерный `ng serve` и `config.json`
- [client/README.md](../../client/README.md) — список платформенных конфигураций Angular
