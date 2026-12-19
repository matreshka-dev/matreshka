---
name: use-enum
description: >-
  Закрытый набор значений в Matreshka описывается TypeScript enum, а не string union.
  Применяй при добавлении поля протокола, payload, конфига, команды или публичного
  API BFF/клиента с фиксированным списком значений (kind, mode, preload, crossOrigin, status).
---

# Enum вместо string union

Если у поля конечный список допустимых значений, делай `enum`, а не `"audio" | "video"`.

```ts
export enum MediaPreload {
  None = "none",
  Metadata = "metadata",
  Auto = "auto",
}
```

Имя члена пиши в PascalCase, а справа ставь реальное значение: ровно ту строку, которая уходит на провод или во внешний API (атрибут DOM, строка протокола).

## Где лежит enum

Это зависит от того, кто видит значение:

- Значение входит в wire-контракт (payload сообщения, поле, общее для BFF и клиента) — `protocols/client-bff-protocol/enums/<name>.ts`. Публичный re-export в BFF делается так же, как у `TextareaResize`: `export { Name } from "@matreshka/client-bff-protocol/enums/<name>"`.
- Значение нужно только BFF — enum в пакете `bff/`.
- Значение нужно только клиенту — enum в пакете `client/`.

В протокол кладём только то, что реально общее.

## Когда enum не нужен

Свободные строки, числа, флаги и идентификаторы (`src`, текст ошибки, `mediaId`) остаются обычными типами. Enum нужен только для закрытого набора, который автор API перечисляет целиком.
