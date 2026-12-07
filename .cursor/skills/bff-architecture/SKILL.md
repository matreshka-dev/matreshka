---
name: bff-architecture
description: >-
  Структура и правила организации файлов в matreshka/bff. Use when creating or
  refactoring files in bff/, adding a component, platform, platform service,
  action or Context API, splitting a large file, or deciding where code and types go.
---

# Архитектура файлов в bff

## Карта папок

`components/`

- `base/` — базовые классы (`component`, `entry-component`).
- `entries/` — entry-компоненты (наследники `EntryComponent`): `app`, `page`, `dialog`, `popover`.
- `overlay/` — дескриптор слоя наложения (не компонент и не entry); `boot/` — запуск серверных компонентов (функция, не компонент).
- `layout/` — `stack`, `grid`, `container`, `line`; `layout/aliases/` — алиасы (`button`, `column`, `row`, `surface`), каждый в своей папке.
- `collections/` — `for-each`, `item-list`, `board`.
- `map/`, `camera/`, `file-picker/`, `charts/<chart>/` — самостоятельные компоненты, без промежуточной группы.
- `form/` — компонент `form`.
- `inputs/` — поля ввода (`text-input`, `number-input`, ...), независимы от `form`.
- `outputs/` — компоненты вывода (`text`, `image`, ...).
- `actions/`, `utils/`, `webmcp/` — вспомогательный код, каждый элемент в своей папке; `enum/`, `types/` — плоские наборы.

`core/`

- `app/` — `matreshka`, `router`, `boot`, `entry-context`.
- `session/` — `client`, `client-context`, `client-storage`, `gateway-connection`, `reliable-delivery`.
- `context/` — `context/`, `context-ref/`, `context-create/`, `assert-client-update-schema/`, `diff/`.
- `actions/`, `conditions/`, `local/`, `types/`, `utils/` — как есть.

`platforms/`

- `base/` — `platform`, `client-platform`, `server-platform`.
- `targets/` — конкретные платформы (`browser`, `web`, `pwa`, `mobile`, `ios`, `android`, `telegram-mini-app`, `max-mini-app`).
- `services/` — платформенные сервисы (`media`, `recording`, `local-file`, `popover-show`).
- `utils/` — общие helpers платформенных действий.

Новый компонент кладётся в группу по смыслу, новая платформа — в `targets/`, новый платформенный сервис — в `services/`.

## Правила

1. **Папка на элемент.** Каждый компонент, платформа, сервис, action и Context API живёт в своей папке, даже если файл один: `layout/stack/stack.ts`, `index.ts`, `stack.spec.ts`. Компоненты (включая inputs, outputs, charts, aliases) исключений не имеют. Исключение — только наборы без собственной логики (`enum/`, `conditions/`, `core/actions/`, `core/utils/`, `core/types/`): один файл на элемент. Как только элемент обрастает логикой, он переезжает в свою папку.
2. **`index.ts`** реэкспортирует только публичное API папки (основной файл и `*.types.ts`). Код вне папки импортирует через `index.ts`, а не через внутренние файлы.
3. **Типы в `*.types.ts`.** Публичные типы и generic-хелперы без рантайма выносятся рядом с основным файлом. Импортировать через `import type`, чтобы не появлялись циклы. Основной файл может сделать `export type * from "./x.types"`.
4. **Приватные типы и вспомогательные функции** (не экспортируемые из основного файла) выносятся в `x.types.ts` и `x.helpers.ts`; в основном файле остаются класс, фабрика и публичные функции. Основной файл реэкспортирует публичные типы через `export type { ... } from "./x.types"`.
5. **Zod-схемы входящих сообщений в `*.schemas.ts`.**
6. **Состояние модуля (реестры, кэши) — отдельный файл** с маленьким API (пример: `context-registry.ts`).
7. **Чистые алгоритмы отдельно от класса** (пример: `core/context/diff/`).
8. **Приватные вспомогательные классы и helpers — отдельные файлы в папке элемента** (пример: `for-each-context.ts`, `for-each-helpers.ts`).
9. **Тесты рядом с кодом**, в папке элемента.
10. **Размер.** Ориентир — до 300 строк на файл, в шапке класса нет блока типов. Файлы короче примерно 150 строк без явной пользы не дробить.

## Импорты и экспорт пакета

- Между папками — через `index.ts` соседней папки; внутри папки — прямые пути к файлам.
- Новый публичный элемент добавляется в barrel группы или в корневой barrel (`components/index.ts`, `core/index.ts`, `platforms/index.ts`).
- `exports` в `package.json` содержит wildcard `./components/*`, `./core/*`, `./platforms/*`: путь соответствует файлу в `dist`. Потребителям рекомендуем корневые barrel (`@matreshka/bff/components`), а не глубокие пути.

## Пример: новый компонент `foo`

```
components/foo/
  foo.ts          — класс и фабрика
  foo.types.ts    — публичные типы
  foo.spec.ts     — тесты
  index.ts        — export * from "./foo"; export * from "./foo.types";
```

Затем добавить `export * from "./foo";` в `components/index.ts`.

## Проверка перед завершением

Из папки `bff/`: `npx prettier --write <изменённые пути>`, `npx tsc --noEmit -p tsconfig.build.json`, `npx vitest --run`.
