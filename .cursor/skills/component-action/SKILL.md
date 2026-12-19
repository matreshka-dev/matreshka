---
name: component-action
description: >-
  Imperative-команды BFF-компонентов на клиент (map, stack, text-editor, dialog close и т. д.):
  hot Observable, actionScope, ActionCompletedMessage. Применяй при добавлении или изменении
  методов-команд компонентов, PingableComponentCommandMessage, dispatchComponentCommand,
  runComponentCommand на клиенте.
---

# Команды компонентов

Публичный метод BFF-компонента, который шлёт команду на клиент (`map.setCenter`, `stack.scrollTo`, `dialog.close`, команды text-editor), возвращает hot `Observable<void>`, а клиент обязан подтвердить результат. Так BFF узнаёт, что команда действительно выполнена, а не просто отправлена.

От этого отличается reliable sync (`ForEachSyncComponentsMessage`, `NestedItemsSyncMessage`): это синхронизация состояния, и ack по component-action к ней не добавляется.

Подробнее: `docs/architecture/component-actions.md`, instance id — `docs/advanced/component-instance.md`, API компонентов — `docs/reference/components-list.md`. Общий terminal ack (`ActionCompletedMessage`) описан в скилле `platform-action`.

## Как устроен обмен

Метод возвращает `Observable<void>`, и отправка происходит при вызове, не при подписке.

BFF → клиент идёт `PingableComponentCommandMessage`, payload которого расширяет `ComponentCommandActionPayload`. В нём два адреса с разными ролями:

- `target` — instance id компонента: куда доставить команду и по чему мерить RTT ping;
- `payload.actionScope` — `component-action-<uuid>`, обязательный: по нему связывается ack.

Клиент → BFF отвечает terminal-сообщением с `target === actionScope`: `ActionCompletedMessage` (`action-completed`) при успехе или `ErrorMessage` с `payload.message` при ошибке. Instance id для ack использовать нельзя, только `actionScope`.

В `@matreshka/client-bff-protocol` добавляется схема и `createXxxMessage`; payload обязан расширять `ComponentCommandActionPayload` (проверяется на этапе компиляции). Сообщения распознаются через `isType(BffToClientType.X)` / `isPingableComponentCommandMessage`.

### BFF

```ts
setCenter(center: MapSetCenterPayload, instances?: ComponentInstance[]) {
  return this.dispatchComponentCommand(
    instances,
    (target, actionScope) =>
      createMapSetCenterMessage(target, { ...center, actionScope }),
  );
}
```

Без `instances` команда уходит на все `this.instances` с `client`, с `instances` — только на переданные. Если instances несколько, их observables объединяются через `forkJoin`. Если подключённых clients нет, возвращается `of(undefined)`, то есть Observable сразу завершается.

Файлы: `bff/components/base/component/component.ts` (`dispatchComponentCommand`), `bff/components/utils/targeted-client-component-action/targeted-client-component-action.ts`; общая логика ack — `bff/core/utils/targeted-client-action.ts`.

### Client

```ts
this.componentCommandMessages$.subscribe((message) => {
  if (isType(BffToClientType.MapSetCenter)(message)) {
    this.runComponentCommand(message, () => {
      /* выполнить команду */
    });
  }
});
```

`runComponentCommand` есть в `ServerComponent`; внутри он вызывает `runTargetedAction(postman, message.actionScope, action)` (утилиты в `client/src/app/utils/targeted-action.ts`). Входящие фильтрует `componentCommandMessages$` — по `target` / `componentIdMatchesInstance`.

Подтверждать нужно в момент, когда UI или API действительно отработали, не раньше:

- для async-действия — `await` внутри action (`camera.switchToCamera`);
- для smooth scroll — `waitForElementScrollEnd`;
- для закрытия dialog/popover — после `destroyed$` (`waitForPopupDestroyed`).

## Чего не делать

Публичный метод команды не должен быть void или `return this` без `Observable`. Не отправляй pingable-команду из публичного API через `broadcast()` или прямой `outcomingMessage$.next`. И не добавляй component-action ack к sync-сообщениям `ReliableComponentCommandMessage`, если об этом не просили.

## Что обновить при добавлении команды

- `protocols/client-bff-protocol/messages/bff-to-client/components/...`: тип и `createXxxMessage` через `pingable()`, payload с `ComponentCommandActionPayload`, член enum и union. Zod-схема не нужна.
- `bff/components/*.ts`: публичный метод с `return this.dispatchComponentCommand(...)`.
- `client/.../server/**/*.component.ts`: ветка в `componentCommandMessages$` с `runComponentCommand`.
- Документация: `docs/reference/components-list.md` (и `component-actions.md`, если у завершения новая семантика).

## Сравнение с platform-action

|                   | Platform                            | Component                                                    |
| ----------------- | ----------------------------------- | ------------------------------------------------------------ |
| Correlation       | `target` = `platform-action-<uuid>` | `actionScope` = `component-action-<uuid>`                    |
| Адресация команды | `target` на BffToClient             | `target` = instance id                                       |
| BFF helper        | `targetedClientPlatformAction`      | `targetedClientComponentAction` / `dispatchComponentCommand` |
| Client helper     | `runPlatformAction`                 | `runComponentCommand`                                        |
| Terminal success  | `ActionCompletedMessage`            | то же                                                        |
