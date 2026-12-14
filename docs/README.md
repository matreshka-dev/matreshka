# Документация Matreshka

Matreshka — **server-driven UI** на BFF: вы описываете страницы, состояние и поведение на сервере; универсальный клиент рендерит UI и шлёт события обратно.

## Ссылки

- [Сайт](https://matreshka.dev/)
- [npm](https://www.npmjs.com/org/matreshka)
- [Telegram-канал](https://t.me/matreshkadev)
- [Связаться](https://t.me/DmitriyTretyakov)

```text
Клиент  ←→  transport  ←→  BFF (@matreshka/bff)
                ↑
         gateway (опционально)
```

## С чего начать (BFF-разработчик)

Начните с onboarding — **~1–2 часа до первого экрана в браузере**:

1. [Обзор](getting-started/overview.md) — модель и пакеты
2. [Локальная настройка](getting-started/local-setup.md) — сборка и клиент
3. [Первое приложение](getting-started/first-app.md) — Page, route, WebSocket
4. [Состояние и события](getting-started/state-and-events.md) — Context и форма
5. [Следующие шаги](getting-started/next-steps.md) — продолжение обязательного маршрута

Готовый клиент с npm (без сборки Angular): [Клиент из npm](getting-started/client-from-npm.md).

Android / iOS (Capacitor): [Сборка и запуск Android / iOS](getting-started/mobile-build-and-run.md).

Обновление BFF и клиента: [Обновление пакетов](getting-started/updating.md).

После onboarding не переходите сразу к рецептам: страница «Следующие шаги»
последовательно проведёт через основы роутинга, состояния, компонентов, событий,
layout и overlays. Только после этого маршрут ведёт в Cookbook.

## Разделы документации

| Раздел          | Для кого                           | Ссылка                                           |
| --------------- | ---------------------------------- | ------------------------------------------------ |
| Getting started | Первое знакомство                  | [getting-started/](getting-started/overview.md)  |
| Guides          | Пошаговые темы после onboarding    | [guides/README.md](guides/README.md)             |
| Recipes         | Одна задача — один рецепт          | [recipes/cookbook.md](recipes/cookbook.md)       |
| Reference       | Полные каталоги API                | [reference/README.md](reference/README.md)       |
| Advanced        | Сложные сценарии                   | [advanced/README.md](advanced/README.md)         |
| Architecture    | Протокол, доставка, reconnect      | [architecture/README.md](architecture/README.md) |
| Gateway         | Несколько BFF / единая точка входа | [gateway/README.md](gateway/README.md)           |
| AI              | Agent skills для Cursor            | [ai/agent-skills.md](ai/agent-skills.md)         |

**Reference**, **Architecture**, **Advanced** и **Gateway** не входят в основной
маршрут — открывайте их по мере задачи.

## Пакеты в монорепозитории

- `bff/` — `@matreshka/bff`
- `protocols/client-bff-protocol/` — `@matreshka/client-bff-protocol` (client ↔ BFF)
- `protocols/gateway-bff-protocol/` — `@matreshka/gateway-bff-protocol` (gateway ↔ BFF)
- `shared/` — `@matreshka/shared`
- `gateway/` — `@matreshka/gateway`
- `client/` — универсальный Angular-клиент

Корневая сборка: `npm run build` (client-bff-protocol → gateway-bff-protocol → shared → gateway → bff).

Semver и каскад релизов: [reference/versioning.md](reference/versioning.md).

## Agent Skills

```bash
npx skills add matreshka-dev/agents--skill
```

Подробнее — [ai/agent-skills.md](ai/agent-skills.md).
