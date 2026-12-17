# Matreshka Client

Универсальный Angular runtime Matreshka (проект Delta). Логику UI описывают на BFF — см. [документацию](../docs/getting-started/local-setup.md).

## Разработка

Клиент в npm workspace: зависит от локальных `@matreshka/client-bff-protocol` и `@matreshka/shared`. Из корня репозитория: `npm install && npm run build`, затем:

```bash
cd client
ng serve
# или с автоматическим открытием браузера
ng serve --open
```

## Сборка

```bash
ng build
```

## Сборка и разработка под платформы

Приложение поддерживает несколько платформ. Каждая платформа собирается отдельно — в бандл попадает только код нужной платформы, что уменьшает размер приложения.

### Доступные платформы

| Платформа         | Конфигурация |
| ----------------- | ------------ |
| Browser           | `browser`    |
| Android           | `android`    |
| iOS               | `ios`        |
| Telegram Mini App | `telegram`   |
| MAX Mini App      | `max`        |

### Режимы сборки

Для каждой платформы доступны два режима:

- **development** — без оптимизации, с source maps (по умолчанию для `ng serve`)
- **production** — оптимизация, минификация, хеши в именах файлов

Конфигурации объединяются через запятую: `платформа,режим`.

### Команды

```bash
# Разработка под платформу (development режим)
ng serve --configuration=browser
ng serve --configuration=android
ng serve --configuration=ios
ng serve --configuration=telegram
ng serve --configuration=max

# Production-сборка под платформу (+ inject src/assets/config.json в dist)
npm run build:browser
npm run build:android
npm run build:ios
npm run build:telegram
npm run build:max

# Development-сборка (для отладки; config.json уже в assets)
ng build --configuration=android,development
```

Production Angular **не** кладёт `config.json` в dist (чтобы он не попал в npm-пакеты `@matreshka/client-*`). Скрипты `build:<platform>` после `ng build` копируют `src/assets/config.json` — удобно для Cap и локальной раздачи `dist`. Публикация на npm идёт через `publish-packages.mjs` без inject.

### По умолчанию

Без указания конфигурации используется `browser`. Файл `platforms/platform-provider.ts` реэкспортирует провайдер из `platforms/targets/browser/platform-provider.ts`.

### Service Worker (PWA)

Service Worker включается только для платформ `browser` — там, где приложение работает как PWA. Для других платформ он не используется.

### Capacitor (Android / iOS)

Команды `cap sync` / `cap run` и live reload через `ng serve` + `--url` — в [документации](../docs/getting-started/mobile-build-and-run.md). Статичный бандл: `npm run build:ios` / `npm run build:android`, затем `npx cap run ios|android`. OTA (Over-The-Air) обновление клиента из npm (native iOS/Android, плагины `@matreshka/capacitor-client-update` и `@matreshka/capacitor-native-log` в `plugins/`): [mobile-client-ota](../docs/architecture/mobile-client-ota.md).
