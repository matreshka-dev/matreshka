# @matreshka/client-bff-protocol

Wire-контракт между клиентом Matreshka и BFF: типы сообщений (plain-объекты), zod-схемы, enum-ы, надёжная доставка и сериализуемые типы UI на проводе.

Сторонний клиент или BFF может подключить только этот пакет — без `@matreshka/bff` и без утилит `@matreshka/shared`.

## Установка

```bash
npm install @matreshka/client-bff-protocol
```

## Пример

```typescript
import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import { createAppBackMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/app/app-back-message";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
import type { BffToClientMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-message";
import { bffToClientMessageSchema } from "@matreshka/client-bff-protocol/schemas";
import type { PageConfig } from "@matreshka/client-bff-protocol/types/page-config";
import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";

const outgoing = createAppBackMessage();
const raw = JSON.stringify(outgoing); // сообщение и есть JSON

// BFF/gateway: валидация входящего
const message = bffToClientMessageSchema.parse(JSON.parse(raw));

// клиент (доверенный BFF): приведение типа
const trusted = JSON.parse(raw) as BffToClientMessage;

if (isType(BffToClientType.AppBack)(trusted)) {
  // сужение типа
}
```

Сообщения — discriminated unions на enum `BffToClientType` / `ClientToBffType`. Тип выводится из zod-схемы (`z.infer`). Клиент импортирует схемы только через `import type` (или не импортирует вовсе); runtime-валидация — в BFF/gateway через `@matreshka/client-bff-protocol/schemas`.

Subpath-импорты (`@matreshka/client-bff-protocol/messages/...`, `@matreshka/client-bff-protocol/types/...`, `@matreshka/client-bff-protocol/enums/...`, `@matreshka/client-bff-protocol/schemas`) соответствуют структуре каталогов в `dist/`.

Semver npm-пакета в рантайме (Node/BFF, поиск `package.json` вверх от `dist/version.js`, как в `@matreshka/bff`):

```typescript
import { version } from "@matreshka/client-bff-protocol/version";
```

В браузере `node:fs` недоступен, поэтому клиент читает semver через subpath `protocol-version` (инлайнится JSON из `package.json`):

```typescript
import { protocolVersion } from "@matreshka/client-bff-protocol/protocol-version";
```

В handshake поле `protocolVersion` подставляют фабрики `createHandshakeMessage` из `package.json` пакета (в бандле Angular — через инлайн JSON).

## Semver

Breaking для этого пакета: новые или изменённые типы сообщений client ↔ BFF, типы/enums на проводе, контракт надёжной доставки. Переименование npm-пакета с `@matreshka/protocol` не считается breaking само по себе.

Базовые `Message` / guard-хелперы продублированы в `@matreshka/gateway-bff-protocol`. При изменении JSON-обёртки (`type`, `payload`) поднимайте major **в обоих** protocol-пакетах в одном релизе.

## Документация

- [Документация Matreshka](https://github.com/matreshka-dev/matreshka/tree/main/docs/README.md)
- [Протокол и сообщения](https://github.com/matreshka-dev/matreshka/tree/main/docs/architecture/client-bff-protocol.md)
- [Надёжная доставка](https://github.com/matreshka-dev/matreshka/tree/main/docs/architecture/message-delivery.md)

## Лицензия

[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ru) (указание авторства, некоммерческое использование). Некоммерческое использование, распространение и адаптация — при соблюдении условий лицензии.

**Коммерческое использование** (в т.ч. в продуктах и сервисах с выручкой) — только по отдельному соглашению: [dmitriy.tretyakov.work@gmail.com](mailto:dmitriy.tretyakov.work@gmail.com).

Полный текст: [LICENSE](./LICENSE).
