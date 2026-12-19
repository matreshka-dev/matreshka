# Matreshka Workspace

Монорепозиторий с BFF-частью Matreshka, общими контрактами протокола, gateway и универсальным клиентом.

## Ссылки

- [Сайт](https://matreshka.dev/)
- [npm](https://www.npmjs.com/org/matreshka)
- [Telegram-канал](https://t.me/matreshkadev)
- [Связаться](https://t.me/DmitriyTretyakov)

## Что здесь находится

- `bff` — server-driven UI runtime: роутинг, страницы, контексты, DSL компонентов, platform API.
- `shared` — общие типы, enum-ы и message-контракты между BFF и клиентом.
- `gateway` — прослойка между клиентами и несколькими BFF (опционально).
- `client` — универсальный runtime-клиент (Angular).

## Документация

Точка входа — [`docs/README.md`](docs/README.md).

Разделы:

1. [Установка и настройка](docs/1-install/README.md) — starter, ручная установка, клиент, мобильные сборки, обновление, Agent Skills.
2. [Основные понятия](docs/2-concepts/README.md) — клиент, страницы и компоненты, контексты, события, роутинг.
3. [API и рецепты](docs/3-api/README.md) — справочники, рецепты, gateway.
4. [Для опытных](docs/advanced/README.md) — тонкие сценарии.
5. [Архитектура](docs/architecture/README.md) — протокол и внутреннее устройство, для тех, кто пишет саму matreshka.

## Команды

```bash
npm run build
```

Собирает `@matreshka/shared`, `@matreshka/gateway` и `@matreshka/bff`.

Клиент — в том же workspace: после `npm run build` → `cd client && ng serve`.

## Angular MCP

Для подключения Angular MCP в Cursor создайте локальный `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "angular-cli": {
      "command": "npm",
      "args": ["--silent", "run", "mcp:angular"]
    }
  }
}
```

Cursor будет запускать MCP-сервер автоматически. Выполнять
`npm run mcp:angular` в терминале не нужно: при интерактивном запуске Angular
CLI только выводит пример конфигурации для MCP-хоста.
