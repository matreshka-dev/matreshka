# Надёжная доставка сообщений

Страница описывает, как BFF и клиент matreshka гарантируют доставку сообщений: какие сообщения считаются надёжными (reliable), как работают подтверждения получения, повторные отправки, отбрасывание дублей и измерение времени отклика (RTT, round-trip time — время от отправки до подтверждения).

## Зачем это нужно

Транспорт в matreshka бывает разным: `WS`, `WSS`, `SSE` и другие реализации поверх общего протокола. Сообщение может уйти, но не дойти до получателя. Может и дойти дважды — после переподключения, повторной отправки или из-за нестабильной сети.

Рантайм должен вести себя так:

- отправитель знает, что сообщение действительно дошло;
- если потерялось сообщение или подтверждение, сообщение отправляется повторно;
- получатель не выполняет прикладной обработчик дважды для одного сообщения;
- RTT считается по лёгким сообщениям, и старые повторные попытки его не искажают.

## Где находится код

- `protocols/client-bff-protocol/messages/reliable-delivery.ts` — общий алгоритм: повторы, подтверждения, отбрасывание дублей, RTT.
- `protocols/client-bff-protocol/messages/message.ts` — типы `Message`, `Targeted`, `Reliable`, `Pingable` и хелперы `reliable()`, `pingable()`, `nextAttempt()`, `isReliable()`, `isPingable()`, `isType()`.
- `protocols/client-bff-protocol/messages/message.schema.ts` — zod-схемы полей надёжной доставки и подтверждения.
- `protocols/client-bff-protocol/messages/bff-to-client/component-command-message.ts` — команды компоненту: `PingableComponentCommandMessage`, `ReliableComponentCommandMessage` и проверка `isComponentCommandMessage`.
- `protocols/client-bff-protocol/messages/bff-to-client/message-received-message.ts` — подтверждение получения от BFF.
- `protocols/client-bff-protocol/messages/client-to-bff/message-received-message.ts` — подтверждение получения от клиента.
- `client/src/app/services/postman.service.ts` — подключение алгоритма на клиенте.
- `bff/core/session/client/client.ts` — подключение алгоритма на BFF.

## Общая форма сообщения

Любое сообщение передаётся как JSON-объект такой формы:

```ts
type IncomingMessageData = {
  type: string;
  payload?: unknown;
  target?: string; // только у адресных сообщений
  id?: string;
  attempt?: number;
};
```

Поля `id` и `attempt` есть только у надёжных сообщений:

- `id` — идентификатор логического сообщения;
- `attempt` — номер попытки отправки этого сообщения.

Главное: при повторной отправке меняется только `attempt`, а `id` остаётся прежним.

## Типы сообщений

Сообщения — обычные объекты, которые сериализуются в JSON. Их виды описываются типами TypeScript и хелперами, а не классами:

- `Message`, `Targeted`, `Reliable` — типы, которые можно комбинировать, из `messages/message.ts`;
- `reliable()` добавляет `id` и `attempt: 1`, `nextAttempt(message)` увеличивает номер попытки;
- `pingable()` делает то же, что `reliable()`, и дополнительно помечает объект у отправителя через `WeakSet`, чтобы по нему считался RTT. В JSON эта пометка не попадает;
- `isReliable`, `isPingable` и `isType(Enum.X)` заменяют прежние проверки через `instanceof`;
- `PingableComponentCommandMessage` — объединение лёгких команд экземпляру компонента (`DialogClose`, команды карты и текстового редактора и т. д.) с полем `payload.actionScope`;
- `ReliableComponentCommandMessage` — тяжёлые команды синхронизации (`ForEachSyncComponents`, `NestedItemsSync`), которые не должны искажать RTT;
- сообщения `*MessageReceived` не надёжные: на подтверждение не нужно отвечать подтверждением.

## Обычная доставка

Так выглядит доставка одного надёжного сообщения без потерь:

```mermaid
sequenceDiagram
  participant sender as Sender
  participant tracker as ReliableDelivery(sender)
  participant transport as Transport
  participant receiver as ReliableDelivery(receiver)
  participant app as Application code

  sender->>tracker: emit outgoing reliable message
  tracker->>tracker: remember pending[id]\nsentAt = now\nstart retry timer
  tracker->>transport: send message(id, attempt=1)
  transport->>receiver: deliver message
  receiver->>transport: send message-received(id, attempt=1)
  receiver->>receiver: deduplicate by id
  receiver->>app: forward original message once
  transport->>tracker: deliver message-received(id, attempt=1)
  tracker->>tracker: stop retry timer\nremove pending[id]
  tracker->>tracker: update RTT if message is pingable
```

## Доставка при потере подтверждения

```mermaid
sequenceDiagram
  participant sender as Sender
  participant tracker as ReliableDelivery(sender)
  participant transport as Transport
  participant receiver as ReliableDelivery(receiver)

  sender->>tracker: outgoing reliable message
  tracker->>transport: send message(id, attempt=1)
  transport->>receiver: deliver message(id, attempt=1)
  receiver->>transport: send message-received(id, attempt=1)
  Note over transport: message-received lost
  tracker->>tracker: retry timeout reached
  tracker->>transport: resend message(id, attempt=2)
  transport->>receiver: deliver duplicate logical message
  receiver->>transport: send message-received(id, attempt=2)
  receiver->>receiver: skip application handling\nbecause id already processed
  transport->>tracker: deliver message-received(id, attempt=2)
  tracker->>tracker: stop retries\nupdate RTT for attempt=2 only if pingable
```

## Что делает отправитель

### Запоминает исходящее сообщение

Когда уходит надёжное сообщение, `ReliableDelivery.observeOutgoing()`:

- проверяет через `isReliable` и `isPingable`, что сообщение действительно надёжное;
- записывает его в `pending` по ключу `message.id`;
- запоминает `sentAt` для текущей попытки;
- отменяет старый таймер, если это повторная отправка;
- ставит новый таймер `rxjs` на повтор.

### Отправляет повторно

Если подтверждение не пришло вовремя:

- таймер вызывает `nextAttempt(message)`;
- тот же объект сообщения снова уходит наружу;
- при следующем проходе через `observeOutgoing()` обновляется `sentAt` и заново ставится таймер.

Таймаут повтора по умолчанию — `2000` мс.

### Прекращает повторы

Когда приходит `message-received` с известным `id`:

- таймер повтора отменяется;
- запись удаляется из `pending`;
- новые повторы этого сообщения не планируются.

Подтверждение любой попытки останавливает повторы. Так сделано намеренно: если подтверждение пришло, значит, хотя бы одна попытка с этим `id` дошла до получателя.

## Что делает получатель

### Отвечает подтверждением

На каждое входящее надёжное сообщение получатель отправляет отдельное `message-received`:

```ts
{
  id: message.id,
  attempt: message.attempt,
}
```

Подтверждение отправляется всегда, даже если сообщение уже обрабатывалось. Сеть могла потерять не само сообщение, а предыдущее подтверждение.

### Отбрасывает дубли

После отправки подтверждения получатель проверяет, встречался ли уже этот `message.id`:

- если `id` новый, сообщение передаётся дальше в прикладной `incomingMessage$`;
- если `id` уже обрабатывался, прикладной код сообщение второй раз не получает.

Транспорт может доставить сообщение несколько раз, но обработчики на BFF и клиенте получают каждое логическое сообщение не больше одного раза.

## Почему для дублей две структуры

`ReliableDelivery` хранит две связанные структуры:

- `receivedIds: Set<string>` — быстро отвечает, встречался ли этот `id`;
- `receivedOrder: string[]` — порядок поступления, чтобы удалить самый старый `id`, когда окно переполнено.

Это окно ограниченного размера:

- поиск быстрый благодаря `Set`;
- старые `id` удаляются явно и предсказуемо благодаря отдельной очереди.

По умолчанию окно хранит `1000` последних `id`.

## RTT и `ping`

Matreshka считает RTT не по всем надёжным сообщениям, а только по созданным через `pingable()`.

Тяжёлые сообщения, например сериализованная страница или `ForEachSyncComponentsMessage`, несут много данных. Время их доставки отражает не только состояние сети, но и стоимость сериализации, передачи и обработки большого JSON.

Поэтому для RTT подходят только лёгкие сообщения:

- данных в них немного;
- время доставки близко к реальной задержке сети;
- изменение RTT по ним помогает диагностировать соединение.

### Зачем в подтверждении `attempt`

Бывает, что повтор уже ушёл, а сразу после этого пришло подтверждение более старой попытки. Без `attempt` отправитель не понял бы, к какой попытке относится подтверждение.

Поэтому `message-received` содержит два значения:

- `id` — логическое сообщение;
- `attempt` — попытка, которую увидел получатель.

### Как считается RTT

- любое подтверждение с известным `id` останавливает повторы;
- RTT обновляется, только если исходное сообщение создано через `pingable()`;
- RTT обновляется, только если `receipt.attempt === pending.message.attempt`.

Так подтверждение старой попытки, пришедшее после новой отправки, не даёт ложного значения RTT.

## Проверка входящих сообщений

### На BFF

`bff/core/session/client/client.ts` разбирает входящий JSON и проверяет его zod-схемами через `parseClientToBffMessage`:

- поле `type` и необязательный `payload` проверяются у всех сообщений, у адресных — ещё и `target`;
- `id` и `attempt` либо есть оба, либо нет ни одного.

Сообщение, где есть `id`, но нет `attempt`, BFF не примет.

### На клиенте

Клиент тонкий и доверяет структуре сообщений от BFF. Поля `id` и `attempt` приходят в JSON как есть и дополнительно не проверяются.

## Подключение в рантайме

### Клиент

`PostmanService` на клиенте:

- разбирает входящее сообщение в `BffToClientMessage`;
- пропускает его через `ReliableDelivery.handleIncoming()`;
- передаёт дальше только сообщения, которых ещё не было;
- следит за исходящим потоком и ставит сообщения в ожидание с повтором;
- очищает `ReliableDelivery` в `detachSource()`.

### BFF

`Client` на BFF:

- проверяет и разбирает входящий JSON;
- пропускает его через `ReliableDelivery.handleIncoming()`;
- подписывается на `outcomingMessage$`, чтобы отслеживать исходящие надёжные сообщения;
- через `attachTransport` и `detachTransport` включает и отключает фактическую отправку в сокет или SSE;
- при `disconnect$` вызывает `ReliableDelivery.pause()`, при `reconnect$` — `ReliableDelivery.resume()`;
- очищает состояние `ReliableDelivery` в `destroy()`.

### BFF: обрыв, ожидание переподключения и переподключение

На BFF объект `Client` может оставаться в памяти без активного транспорта — это период ожидания переподключения (grace period), см. [Эксплуатация и ограничения](operations.md). В это время прикладной код продолжает писать в `outcomingMessage$`, но отправка отключена через `detachTransport()`.

Для надёжных сообщений работают два слоя:

| Слой               | За что отвечает                         | Реализация на BFF                     |
| ------------------ | --------------------------------------- | ------------------------------------- |
| Шлюз транспорта    | Есть ли живой сокет или SSE             | `attachTransport` / `detachTransport` |
| Надёжная доставка  | Ждём ли подтверждения, нужен ли повтор  | `ReliableDelivery.pause` / `resume`   |

```mermaid
sequenceDiagram
  participant App as BFF_app
  participant Client as Client
  participant RD as ReliableDelivery
  participant Transport as socket

  App->>Client: outcomingMessage$.next(reliable)
  Client->>RD: observeOutgoing
  Client->>Transport: forward (if attached)

  Note over Transport: disconnect
  Client->>Client: detachTransport
  Client->>RD: pause()

  App->>Client: outcomingMessage$.next(reliable)
  Client->>RD: observeOutgoing (pending)
  Note over Transport: не отправляется

  Note over Transport: reconnect
  Client->>Client: attachTransport
  Client->>RD: resume()
  RD->>Client: emitOutgoing(pending...)
  Client->>Transport: forward
```

Ненадёжные сообщения при обрыве на BFF в очередь не ставятся: транспорт отключён, а `ReliableDelivery` их не отслеживает.

На клиенте отправка при отсутствии соединения сделана отдельно — через `Source.pendingMessages` (см. [`client/src/app/transports/source.ts`](../../client/src/app/transports/source.ts)). `ReliableDelivery.pause` и `resume` там пока не используются.

## Что гарантируется и что нет

### Гарантируется

- надёжные сообщения не теряются бесследно, если временно пропало подтверждение;
- дубли не приводят к повторному выполнению прикладного кода;
- RTT считается только по подходящим сообщениям;
- алгоритм одинаково работает в обе стороны.

### Не гарантируется

- доставка ровно один раз на уровне транспорта;
- сохранение ожидающих сообщений после перезапуска процесса;
- бесконечная история для отбрасывания дублей;
- корректное восстановление, если BFF потерял состояние в памяти.

Иначе говоря, транспорт доставляет сообщение хотя бы один раз, а прикладной код получает его без дублей. Полноценной распределённой очереди здесь нет.

## Правила для разработки

1. Если новое сообщение должно переживать потери в транспорте, создавайте его через `reliable()`.
2. Если сообщение лёгкое и подходит для измерения RTT, создавайте его через `pingable()`.
3. Не делайте `message-received` надёжным.
4. Если вы обрабатываете сообщения ниже прикладного уровня, исходите из того, что одно логическое сообщение может прийти несколько раз. Отбрасывайте дубли до бизнес-логики или делайте обработку идемпотентной, то есть безопасной для повторного выполнения.
5. Тяжёлые сообщения не используйте для расчёта RTT, даже если они надёжные.
6. Лёгкие команды компоненту входят в `PingableComponentCommandMessage`, тяжёлые — в `ReliableComponentCommandMessage`. Клиентский `componentCommandMessages$` принимает обе группы через `isComponentCommandMessage`.

## Связанные страницы

- [Протокол](protocol.md) — общий протокол и форма сообщений.
- [Эксплуатация и ограничения](operations.md) — переподключение, жизненный цикл клиента и ограничения рантайма.
- [Доставка изменений контекста клиентам](context-update-delivery.md) — как `Context.set` и `replace` ждут подтверждения через `ReliableDelivery.waitForReceipt`.
- [Архитектура](README.md) — оглавление раздела.
