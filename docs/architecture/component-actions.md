# Команды компонентов с подтверждением

Публичные методы BFF-компонентов (`map.setCenter`, `stack.scrollTo`, `dialog.close`, команды text-editor и другие) — это адресные команды. BFF запускает работу на клиенте и получает сигнал о завершении или ошибке.

Похожий механизм у [платформенных команд](platform-actions.md): тот же тип завершающего подтверждения и горячий (hot) `Observable` на BFF.

## Принцип

1. BFF вызывает метод компонента и получает горячий **`Observable<void>`**. Запрос уходит сразу при вызове.
2. В сообщение протокола попадает `PingableComponentCommandMessage`, где **`target`** — id инстанса, а **`payload.actionScope`** — `component-action-<uuid>`, по нему сопоставляется ответ. Базовый тип данных сообщения — `ComponentCommandActionPayload`, команда может добавлять к нему свои поля.
3. Клиент выполняет команду в `runComponentCommand` и отвечает с **тем же** `actionScope`:
   - успех без данных — [`ActionCompletedMessage`](../../protocols/client-bff-protocol/messages/client-to-bff/action-completed-message.ts) (`action-completed`);
   - ошибка — `ErrorMessage` с текстом.

Надёжная синхронизация (`ForEachSyncComponentsMessage`, `NestedItemsSyncMessage`) — отдельный контракт, без подтверждения команды компонента.

## BFF

- [`dispatchComponentCommand`](../../bff/components/base/component/component.ts) отправляет по одному сообщению каждому инстансу, у которого есть клиент. Если инстансов несколько, ответы объединяются через `forkJoin`.
- [`targetedClientComponentAction`](../../bff/components/utils/targeted-client-component-action/targeted-client-component-action.ts) ждёт завершающее сообщение по `actionScope`.

## Клиент

- [`runComponentCommand`](../../client/src/app/components/server/server-component.ts) и [`runTargetedAction`](../../client/src/app/utils/targeted-action.ts).

## Локальные команды компонентов

Для команд, которым не нужно обращаться к BFF и ждать ответа, у компонентов есть API `local`:

```ts
button({
  onClick: ({ instance }) =>
    map.local.setZoom(12),
});
```

`component.local.*` сериализует базовый id компонента и выполняет действие во всех его инстансах. У каждого `ComponentInstance` есть такой же `instance.local.*`: он сериализует конкретный `instance.id` и выполняет действие только в этом инстансе:

```ts
onClick: ({ instance }) => instance.component.local.zoomIn();
onClick: ({ instance }) => instance.local.zoomIn();
```

Локальные команды — обычные `LocalAction` в `interactions`. Клиент находит адресата через `ComponentHubService` и вызывает DOM или API без сообщения на BFF и без подтверждения. Параметры локальной команды совпадают с параметрами серверной; дополнительно локальный метод может принимать `ActionConfig` с условиями (`conditions`).
