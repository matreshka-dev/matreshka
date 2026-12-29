# @matreshka/shared

Утилиты рантайма Matreshka, общие для BFF и клиента (контекст, условия, вложенные элементы).

Контракт обмена сообщениями и сериализуемые типы UI — в пакете [`@matreshka/client-bff-protocol`](../protocols/client-bff-protocol/README.md).

## Установка

```bash
# В прикладном BFF-проекте обычно достаточно `@matreshka/bff` — shared подтягивается транзитивно.
npm install @matreshka/shared
```

## Пример

```typescript
import { fetchFromObject } from "@matreshka/shared/utils/fetch-from-object";
import type { ClientState } from "@matreshka/client-bff-protocol/types/client-state";
import { HandshakeMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/app/handshake-message";
```

Subpath-импорты утилит: `@matreshka/shared/utils/...`. Типы и сообщения протокола — только через `@matreshka/client-bff-protocol/...`.

## Запись по пути

`setObjectProperty` проверяет весь путь до записи. Пустой путь, пустые сегменты и сегменты `__proto__`, `constructor`, `prototype` вызывают исключение. При обходе пути учитываются только собственные свойства. Запись выполняется обычным присваиванием, поэтому у объектов с нестандартным прототипом могут сработать унаследованные сеттеры.

## Документация

- [Документация Matreshka](https://github.com/matreshka-dev/matreshka/tree/main/docs/README.md)
- [Протокол и сообщения](https://github.com/matreshka-dev/matreshka/tree/main/docs/architecture/client-bff-protocol.md)

## Лицензия

[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ru) (указание авторства, некоммерческое использование). Некоммерческое использование, распространение и адаптация — при соблюдении условий лицензии.

**Коммерческое использование** (в т.ч. в продуктах и сервисах с выручкой) — только по отдельному соглашению: [dmitriy.tretyakov.work@gmail.com](mailto:dmitriy.tretyakov.work@gmail.com).

Полный текст: [LICENSE](./LICENSE).
