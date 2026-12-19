---
name: bff-architecture
description: >-
  Структура файлов и папок в matreshka/bff: куда класть компонент, платформу,
  платформенный сервис, action, Context API, типы и хелперы, как разбивать большие файлы.
  Применяй при создании и рефакторинге файлов в bff/.
---

# Архитектура файлов в bff

Правило одно: каждый элемент (компонент, платформа, сервис, action, Context API) живёт в своей папке с `index.ts`, а наружу виден только через неё. Ниже карта папок и правила, которые из этого следуют.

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

- `base/` — `platform`.
- `targets/` — конкретные платформы (`browser`, `web`, `pwa`, `mobile`, `ios`, `android`, `telegram-mini-app`, `max-mini-app`).
- `services/` — платформенные сервисы (`media`, `recording`, `local-file`, `popover-show`).
- `utils/` — общие helpers платформенных действий.

Новый компонент клади в группу по смыслу, новую платформу — в `targets/`, новый платформенный сервис — в `services/`.

## Папка на элемент

Даже если файл один, элемент получает папку: `layout/stack/stack.ts`, `index.ts`, `stack.spec.ts`. Для компонентов (включая inputs, outputs, charts, aliases) исключений нет. Единственное исключение — наборы без собственной логики (`enum/`, `conditions/`, `core/actions/`, `core/utils/`, `core/types/`): там один файл на элемент. Когда элемент обрастает логикой, он переезжает в свою папку.

`index.ts` реэкспортирует только публичное API папки (основной файл и `*.types.ts`). Код снаружи импортирует через `index.ts`, а не через внутренние файлы.

## Как делить файл внутри папки

- **Публичные типы и generic-хелперы без рантайма** — в `x.types.ts` рядом с основным файлом. Импортируй их через `import type`, чтобы не появлялись циклы; основной файл может сделать `export type * from "./x.types"`.
- **Приватные типы и вспомогательные функции** (не экспортируются из основного файла) — в `x.types.ts` и `x.helpers.ts`. В основном файле остаются класс, фабрика и публичные функции; публичные типы он реэкспортирует через `export type { ... } from "./x.types"`.
- **Zod-схемы входящих сообщений** — в `x.schemas.ts`.
- **Состояние модуля** (реестры, кэши) — отдельный файл с маленьким API, например `context-registry.ts`.
- **Чистые алгоритмы** — отдельно от класса, например `core/context/diff/`.
- **Приватные вспомогательные классы и helpers** — отдельные файлы в папке элемента, например `for-each-context.ts`, `for-each-helpers.ts`.
- **Тесты** — рядом с кодом, в папке элемента.

По размеру ориентир — до 300 строк на файл, без блока типов в шапке класса. Файлы короче примерно 150 строк без явной пользы не дроби.

## Импорты и экспорт пакета

Между папками импортируй через `index.ts` соседней папки, внутри папки — прямыми путями к файлам.

Новый публичный элемент добавляется в barrel своей группы или в корневой barrel (`components/index.ts`, `core/index.ts`, `platforms/index.ts`). В `exports` в `package.json` есть wildcard `./components/*`, `./core/*`, `./platforms/*`: путь соответствует файлу в `dist`. Потребителям лучше рекомендовать корневые barrel (`@matreshka/bff/components`), а не глубокие пути.

## Пример: новый компонент `foo`

```
components/foo/
  foo.ts          — класс и фабрика
  foo.types.ts    — публичные типы
  foo.spec.ts     — тесты
  index.ts        — export * from "./foo"; export * from "./foo.types";
```

Затем добавь `export * from "./foo";` в `components/index.ts`.

## Проверка

Из папки `bff/`: `npx prettier --write <изменённые пути>`, `npx tsc --noEmit -p tsconfig.build.json`, `npx vitest --run`.
