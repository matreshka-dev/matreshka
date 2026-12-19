# Сборка под Android и iOS

Мобильные приложения matreshka — это тот же клиент, упакованный в нативную оболочку Capacitor. Здесь описано, как собрать клиент из исходников под Android или iOS, запустить его в эмуляторе или на устройстве и включить live reload.

Что нужно заранее:

- в корне репозитория matreshka выполнены `npm install` и при необходимости `npm run build` (см. [Ручную установку](local-setup.md#работа-с-исходниками-matreshka));
- Node.js 24 или новее (требование Capacitor 9);
- для iOS — Xcode 27 или новее, минимальная версия iOS 16;
- для Android — Android Studio и JDK 21.

Все команды ниже выполняются в папке `client/`.

## Пример

```bash
npm run build:ios
npx cap run ios
```

Для Android:

```bash
npm run build:android
npx cap run android
```

`npm run build:<платформа>` собирает Angular с конфигурацией платформы и кладёт в сборку ваш `src/assets/config.json`. `npx cap run` синхронизирует нативный проект, собирает и устанавливает приложение. Открыть проект в IDE можно командами `npx cap open ios` и `npx cap open android`.

Для Android может понадобиться указать JDK 21, например:

```bash
export JAVA_HOME="$(brew --prefix openjdk@21)/libexec/openjdk.jdk/Contents/Home"
```

## Как это работает

Angular кладёт файлы в `dist/matreshka/browser` — эту папку Capacitor берёт как веб-часть приложения (`webDir`). Без конфигурации платформы собирается браузерная версия, поэтому всегда используйте `build:ios` или `build:android`.

Production-сборка Angular не включает `assets/config.json`, чтобы он не попал в npm-пакеты `@matreshka/client-*`. Скрипты `build:<платформа>` добавляют его после сборки. Для отладки без минификации используйте `ng build --configuration=ios,development`: в development-сборку `config.json` попадает сам.

Синхронизировать нативный проект без запуска:

```bash
npm run build:ios       # или build:android
npx cap sync ios        # или android
```

Флаг `--no-sync` у `cap run` пропускает синхронизацию, если нативная часть уже актуальна.

### Обновление по воздуху

Собранное приложение само скачивает новую веб-часть из npm (OTA, over-the-air). Если `protocolVersion` клиента несовместима с BFF, обновление ставится принудительно. Если версии совместимы или просто вышла новая сборка клиента, обновление скачивается в фоне. Подробности и диагностика — в [Обновлении мобильного клиента](../architecture/mobile-client-ota.md). Нативные сообщения OTA видны в JS-консоли WebView с префиксом `[ClientUpdate:native]`.

После правок TypeScript-части плагинов в `client/plugins/*` пересоберите их:

```bash
npm run build --prefix plugins/client-update
npm run build --prefix plugins/native-log
```

## Live reload

В режиме live reload WebView загружает страницы с запущенного dev-сервера, а не из `dist`. Правки в Angular подхватываются без пересборки нативного приложения.

Запустите dev-сервер с конфигурацией платформы. Без неё `ng serve` соберёт браузерную версию: в ней не будет нативных плагинов и будет другой `applicationId`.

```bash
npx ng serve --configuration=ios
# или
npx ng serve --configuration=android
```

Сервер слушает порт `4200` на всех интерфейсах (`0.0.0.0`), поэтому доступен с устройства в той же сети.

Запустите приложение с адресом dev-сервера. В Capacitor 9 для этого есть один флаг `--url` вместо прежних `-l`, `--host` и `--port`. Для симулятора iOS обычно хватает localhost:

```bash
npx cap run ios --url http://localhost:4200
```

Для эмулятора Android и реальных устройств укажите IP компьютера в локальной сети (узнать его можно командой `ipconfig getifaddr en0`):

```bash
npx cap run ios --url http://192.168.x.x:4200
npx cap run android --url http://192.168.x.x:4200
```

Live reload не поможет, если вы меняли нативный код, плагины, Podfile или Gradle. В этом случае пересоберите приложение через `build:<платформа>` и запустите `cap run` без `--url`. BLE в симуляторе iOS не работает — только на устройстве.

## applicationId на мобильных

Клиент передаёт `applicationId` в рукопожатии. BFF и код приложения часто проверяют его: выбирают настройки клиента, ограничивают маршруты, настраивают CORS или список `applicationIds` в gateway.

| Где запущен клиент | Откуда берётся `applicationId`                              | Пример          |
| ------------------ | ----------------------------------------------------------- | --------------- |
| Браузер            | `window.location.host`                                      | `localhost:4200` |
| Capacitor iOS и Android | `App.getInfo().id`, то есть `appId` из `capacitor.config` | `tmp.matreshka` (значение по умолчанию в репозитории) |

На телефоне это не `localhost:4200` и не адрес live reload. Если BFF проверяет `applicationId`, добавьте в список разрешённых `appId` из Capacitor. Иначе приложение запустится, но покажет белый экран без страницы. При смене `appId` в `capacitor.config.ts` выполните `cap sync` и обновите списки на стороне BFF.

## Адрес BFF

Адрес BFF задаётся в `client/src/assets/config.json` (пример — `config.ws.example.json`). В обычную сборку он попадает через `build:ios` или `build:android`. На эмуляторе и устройстве `127.0.0.1` указывает на само устройство, поэтому укажите IP компьютера или другой доступный адрес.

## Дальше

- [Ручная установка](local-setup.md) — запуск клиента в браузере и `config.json`.
- [client/README.md](../../client/README.md) — все конфигурации платформ и команды `build:<платформа>`.
- [Обновление пакетов](updating.md) — совместимость клиента и BFF.
