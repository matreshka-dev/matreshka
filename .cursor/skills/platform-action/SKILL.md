---
name: platform-action
description: >-
  Платформенные команды Matreshka (BFF Platform → client): hot Observable, targeted ack, ErrorMessage.
  Применяй при добавлении или изменении методов платформы, BffToClient-сообщений платформы,
  runPlatformAction на клиенте, targetedClientPlatformAction, потоков вроде BLE scan,
  семантики navigate/back/reload.
---

# Платформенные команды

Метод платформы на BFF, который что-то делает на клиенте, всегда возвращает hot `Observable`: запрос уходит при вызове, а не при подписке. Клиент в ответ обязан сообщить об итоге: об успехе или об ошибке текстом. Если не сообщит, BFF не узнает, чем всё закончилось, и Observable повиснет. Есть несколько обоснованных исключений, см. ниже.

Подробнее: `docs/architecture/platform-actions.md`, API — `docs/reference/platforms.md`.

## Как устроен обмен

Исходящее сообщение несёт уникальный `target`: `platform-action-<uuid>` или, для длинных сессий вроде BLE, отдельный session target. Все ответы клиента идут с тем же `target`. Различаются два режима.

**One-shot.** После выполнения приходит ровно одно terminal-сообщение: типизированный success с payload (например `MobileGetGeolocationSuccessMessage`), либо `ActionCompletedMessage` (`action-completed`), либо `ErrorMessage` с `payload.message` (текст ошибки или отмены).

**Поток** (например `requestBLEScan`). Приходит много промежуточных сообщений с тем же `target` (`MobileBleReceiveMessage` и т. п.), на каждое BFF-observable делает `next`. Поток заканчивается по `ErrorMessage`, `ActionCompletedMessage`, `Client.destroy$` или по teardown на BFF: когда отписались все observers, на клиент уходит stop (для BLE это `MobileStopMessage`).

### BFF: one-shot

```ts
return targetedClientPlatformAction(this.client, {
  outgoingMessage: (scope) => createMyPlatformMessage(scope, payload),
  parseSuccess: (msg) => {
    if (isType(ClientToBffType.MySuccess)(msg))
      return schema.parse(msg.payload);
  },
  parseFailure: (msg) => {
    /* опционально: отмена UI → Error */
  },
});
```

Файл: `bff/platforms/utils/targeted-client-platform-action.ts`.

### BFF: поток

```ts
return targetedClientPlatformStream(this.client, {
  outgoingMessage: (scope) => createMyStreamStartMessage(scope, config),
  parseItem: (msg) => {
    /* next */
  },
  onTeardown: (scope, client) => {
    /* stop на клиенте */
  },
});
```

Файл: `bff/platforms/utils/targeted-client-platform-stream.ts`. Teardown вызывается и при `Client.destroy$`, и при terminal-сообщениях.

### Client

One-shot: `runPlatformAction(target, async () => { ... })` в `client/src/app/platforms/platform.ts` сам отправит ack или error через `ActionCompletedMessage`. Вместо `ActionCompletedMessage` можно отправить success-сообщение с `message.target`.

Поток: отдельный обработчик, как `requestBleScan`. Он шлёт элементы на `message.target`, ошибку отправляет через `ErrorMessage`, а останавливается по входящему сообщению с тем же target (например `MobileStopMessage`).

### Protocol

В `@matreshka/client-bff-protocol` добавь `createXxxMessage` и член enum. BFF → клиент: обычный тип (`Message` / `Targeted` / `Reliable`) и член union `BffToClientMessage`. Client → BFF: zod-схема, `z.infer` и член `clientToBffMessageSchema`. Сгенерированные файлы вручную не правь.

## Исключения

| Сценарий                       | Как завершается Observable на BFF                                                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`reload()`**                 | `AppReloadMessage` без target; успех — первый `Client.reconnect$` (`client-reload-platform-action.ts`). До reload клиент не может ack.                                  |
| **`navigate()` / `back()`**    | Сообщения без targeted ack; BFF ждёт смену route + доставку page (`client-navigate-platform-action.ts`, `client-back-platform-action.ts`, `client-route-page-wait.ts`). |
| **Длинная BLE-сессия**         | Connect/disconnect/read — targeted action; неожиданный обрыв — отдельный `disconnectNotifyTarget` + `MobileBleDisconnectMessage`.                                       |
| **Синхронное API без клиента** | Не platform-action: `getOverlays()` (снимок на BFF), `initData()` (разбор handshake на BFF). Observable не нужен.                                                        |

Новое исключение допустимо только с явным обоснованием в коде и в `docs/architecture/platform-actions.md`.

## Чего не делать в публичном API платформы

Не пиши void-метод с `client.outcomingMessage$.next(...)` без Observable и без документированного исключения, и не используй колбэки `(err, result) => void`. Не давай запросу и ответу разные `target`. Не забывай на клиенте отправить terminal или error (one-shot) либо элементы и ошибку (поток).

## Что обновить при добавлении команды

- `protocols/client-bff-protocol`: BffToClient — тип и `createXxxMessage` (обычно `pingable()` + targeted) в union; ClientToBff success — zod-схема в `clientToBffMessageSchema`.
- `bff/platforms/*`: метод, возвращающий hot `Observable` через утилиту action/stream.
- `client/src/app/platforms/*`: обработчик входящего типа с ack/error по target.
- Документация: `docs/reference/platforms.md` (и `platform-actions.md`, если появилась новая семантика завершения).

Для команд компонентов, а не платформы, см. скилл `component-action`.
