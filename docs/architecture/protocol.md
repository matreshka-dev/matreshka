# Протокол сообщений

Клиент и BFF в matreshka общаются не через отдельный REST API, а потоком сообщений. Транспорт может быть разным, но типы сообщений и их содержимое от него не зависят.

## Общий вид сообщения

Сообщения без адресата (`handshake`, `page`, сообщения gateway и другие):

```ts
type MessageData = {
  type: string;
  payload?: unknown;
  id?: string;
  attempt?: number;
};
```

Сообщения с адресатом (компонент, контекст, ответ на платформенную команду):

```ts
type TargetedMessageData = MessageData & {
  target: string;
};
```

Транспорт передаёт обычный JSON. Пример сообщения уровня приложения:

```json
{
  "type": "handshake",
  "payload": {
    "applicationId": "localhost:4200",
    "protocolVersion": "0.2.0"
  }
}
```

Поля `id` и `attempt` есть только у сообщений с надёжной доставкой (reliable). Подтверждения получения, повторные отправки, удаление дублей и замер задержки (RTT) описаны в [Доставке сообщений](message-delivery.md).

## Поле target

Поле `target` есть только у сообщений с адресатом и указывает, кому сообщение предназначено:

- `"<context-id>"` — конкретный `Context`;
- `"<component-instance-id>"` — инстанс компонента на клиенте;
- `"platform-action-<uuid>"` — общий id запроса и ответа между BFF и обработчиком платформы на клиенте. Чем может завершиться такая команда (результат, пустое подтверждение или ошибка), описано в [Платформенных командах](platform-actions.md);
- `"<tool-id>"` — id инструмента WebMCP в сообщениях `web-mcp-tool-call`, `web-mcp-tool-result` и `web-mcp-tool-error`.

## Основные группы сообщений

### От BFF к клиенту

- запуск и жизненный цикл приложения: `handshake`, `page`, `app-reload`, `app-reconnect-info`;
- контексты: `context-init`, `context-values`, `context-destroy`;
- компоненты: лёгкие команды (`PingableComponentCommandMessage`), тяжёлые команды вроде обновления `for-each` (`ReliableComponentCommandMessage`), показ dialog и popover;
- подтверждения получения: `message-received` в ответ на надёжные сообщения клиента;
- платформенные команды: навигация, оверлеи, цветовая схема, режим приватности, системные окна выбора (native pickers);
- WebMCP: `web-mcp-tool-result`, `web-mcp-tool-error`.

### От клиента к BFF

- `handshake` — `applicationId` и `protocolVersion`, первое сообщение клиента при новом подключении;
- `client-state` — маршрут, платформа, хранилище, язык, `userAgent`;
- действия пользователя с компонентами: клик, отправка формы, прокрутка, показ и скрытие, а также события отдельных компонентов;
- сообщения контекстов: инициализация и значения;
- подтверждения получения: `message-received` в ответ на надёжные сообщения BFF;
- ответы и ошибки платформенных команд;
- WebMCP: `web-mcp-tool-call`.

## Вызов инструмента WebMCP

Entry сериализует поле `tools` рядом с `properties`. У каждого инструмента есть `id`, `name`, `description`, `annotations` и необязательные `inputSchema` и `conditions`. Через тот же список и тот же вызов работают глобальные инструменты платформы: они не пропадают при смене страницы, а новый `setTools` заменяет предыдущий набор. Функция `execute` остаётся на BFF. Клиент регистрирует инструмент в `document.modelContext`, пока выполняются его `conditions`, и снимает регистрацию, когда условия перестают выполняться, entry уничтожается или глобальный список заменяется. Вызов от ИИ-агента уходит на BFF вместе с аргументами:

```json
{
  "type": "web-mcp-tool-call",
  "target": "<tool-id>",
  "payload": {
    "input": { "text": "Купить молоко" }
  }
}
```

`target` — это `id`, который BFF присвоил инструменту при объявлении, `input` — аргументы вызова. Если у инструмента есть схема, BFF проверяет по ней `input` до вызова `execute` и при несовпадении отвечает `web-mcp-tool-error`. После успешного `execute` BFF отвечает одним сообщением с тем же `target`. Поле `callId` равно `id` надёжного сообщения вызова, чтобы параллельные вызовы одного инструмента не перепутались.

Успешный результат:

```json
{
  "type": "web-mcp-tool-result",
  "target": "<tool-id>",
  "payload": {
    "result": "текст результата",
    "callId": "<id вызова>"
  }
}
```

Ошибка в `execute`:

```json
{
  "type": "web-mcp-tool-error",
  "target": "<tool-id>",
  "payload": {
    "message": "текст ошибки",
    "callId": "<id вызова>"
  }
}
```

## Рукопожатие (handshake)

При **новом** подключении клиент первым отправляет `handshake`:

```json
{
  "type": "handshake",
  "target": "app",
  "payload": {
    "applicationId": "localhost:4200",
    "protocolVersion": "0.2.0"
  }
}
```

`protocolVersion` — версия npm-пакета `@matreshka/client-bff-protocol` по semver. Класс `HandshakeMessage` на клиенте подставляет её сам, передавать её вручную не нужно.

`applicationId` зависит от платформы: в браузере это `hostname:port`, в мобильном приложении — id пакета.

BFF отвечает своим `handshake`:

```json
{
  "type": "handshake",
  "target": "app",
  "payload": {
    "serverInstanceId": "3d65f509-0e49-4bcc-8ff4-b20ca8177dfb",
    "token": "f8bde652-1eb0-4d3e-9de8-d87ff7a871c3",
    "clientDestroyTimeoutMs": 900000,
    "protocolVersion": "0.2.0",
    "settings": {
      "appName": "Delta",
      "fonts": {},
      "colors": {}
    }
  }
}
```

Что здесь важно:

- `token` нужен для переподключения;
- по `serverInstanceId` клиент понимает, не сменился ли экземпляр сервера;
- `protocolVersion` на BFF подставляет конструктор `HandshakeMessage` — из той версии пакета протокола, с которой собран BFF;
- `settings` задают общие настройки приложения.

Клиент сравнивает `protocolVersion` из ответа BFF со своей версией по правилам npm:

- если версии **совпадают** или отличаются **совместимо** (patch; minor при major больше 0), клиент применяет `settings` и работает, а обновление ищет в фоне;
- если отличие **ломающее** (major; minor при major равном 0), `settings` не применяются, и клиент должен обновиться.

Как клиент обновляется: в Capacitor на iOS и Android — через собственный механизм обновления «по воздуху» (OTA, Over-The-Air) из npm, см. [Обновление мобильного клиента](mobile-client-ota.md). В PWA и мини-приложениях — через `SwUpdate.checkForUpdate()` и перезагрузку после `VERSION_READY`. Если при ломающем отличии обновления нет (или это режим разработки), клиент показывает `window.alert` с ошибкой несовместимости.

При **переподключении** (`?token=...`) клиент `handshake` не отправляет — BFF сразу отвечает `app-reconnect-info` или `app-reload`.

## Сообщение client-state

После рукопожатия клиент сообщает BFF своё текущее состояние:

```json
{
  "type": "client-state",
  "target": "app",
  "payload": {
    "route": {
      "visitedAt": 1719240000000,
      "path": "/",
      "query": {}
    },
    "storage": {},
    "language": "ru",
    "userAgent": "Mozilla/5.0",
    "prefersColorScheme": "system",
    "platform": {
      "id": "web-browser",
      "payload": {}
    }
  }
}
```

По `client-state` BFF:

- выбирает страницу через `Router`;
- узнаёт платформу клиента;
- учитывает локальное хранилище и настройки интерфейса.

## Сообщение page

Когда BFF нашёл маршрут и сериализовал страницу, клиент получает `AppPageMessage`:

```json
{
  "type": "page",
  "target": "app",
  "payload": {
    "id": "entry-page-id",
    "class": "page",
    "properties": {
      "title": "Главная",
      "content": [
        {
          "id": "text-id",
          "class": "text",
          "properties": {
            "value": "Привет из BFF"
          }
        }
      ],
      "overlays": []
    }
  }
}
```

Обратите внимание:

- BFF отправляет не HTML, а сериализованное дерево интерфейса;
- `class` задаёт тип компонента;
- `id` нужен, чтобы потом адресовать этому компоненту события и команды.

## Сообщение component-click

Самое простое сообщение от клиента о действии с компонентом:

```json
{
  "type": "component-click",
  "target": "button-instance-id",
  "payload": {}
}
```

Что оно означает:

- клиент сообщает, что пользователь кликнул по компоненту;
- `target` совпадает с `id` компонента из сериализованной страницы;
- `Client` находит зарегистрированные серверные обработчики и вызывает их.

## Сообщение form-submit

Отправка формы выглядит так же, отличается только `type`:

```json
{
  "type": "form-submit",
  "target": "form-instance-id",
  "payload": {}
}
```

В ответ на BFF вызывается `onSubmit` у соответствующего `form(...)`.

## Сообщение component-scroll

Прокрутка передаёт полезные данные:

```json
{
  "type": "component-scroll",
  "target": "stack-instance-id",
  "payload": {
    "offset": 400,
    "viewportSize": 600,
    "contentSize": 1200
  }
}
```

По ним удобно догружать списки и показывать содержимое по мере прокрутки.

## Сообщение component-scroll-to

Направление — от BFF к клиенту. Это программная прокрутка `stack` (команда `scrollTo` на BFF):

```json
{
  "type": "component-scroll-to",
  "target": "stack-instance-id",
  "payload": {
    "value": -2147483648,
    "smooth": false
  }
}
```

Значение `-2147483648` соответствует `ScrollToPosition.End` на BFF.

Поле `value`:

- **`0`** (`ScrollToPosition.Start`) и любое число **`>= 0`** — смещение от начала;
- **`ScrollToPosition.End`** — прокрутка в конец (это зарезервированное особое значение);
- любое другое число **`< 0`** — отступ от конца: `maxScroll + value`.

Для вертикальной колонки `maxScroll = scrollHeight - clientHeight`.

## Сообщение context-init

Когда клиент впервые начинает работать с контекстом, BFF отправляет его полное начальное состояние:

```json
{
  "type": "context-init",
  "target": "context-id",
  "payload": {
    "name": "Alice",
    "draft": ""
  }
}
```

Обычно это происходит при `preload` или когда компонент впервые обращается к `ContextRef`.

## Сообщение context-values от BFF к клиенту

Полное состояние уходит один раз, в `context-init`. Дальше BFF передаёт частичное дерево — только изменившиеся ветви. Примитив заменяет значение. Непустой объект обновляет свойства или создаёт отсутствующий объект из этих свойств. Непустой массив обновляет элементы по позиции. `$remove` удаляет свойства или элементы, `$move` переставляет элементы массива, `$insert` вставляет последовательность элементов, `$set` заменяет узел целиком и не сочетается с другими инструкциями для того же узла. Как BFF выбирает представление, описано в [Diff контекста](context-diff.md).

```json
{
  "type": "context-values",
  "target": "context-id",
  "payload": {
    "user": {
      "age": 26
    },
    "items": {
      "1": 10
    }
  }
}
```

Пустое изменение (`{}`) не отправляется. Дерево сохраняет смысл после `JSON.stringify` и `JSON.parse`.

## Сообщение context-values от клиента к BFF

Когда значение меняется на клиенте, оно приходит в похожем виде:

```json
{
  "type": "context-values",
  "target": "context-id",
  "payload": [{ "key": "draft", "value": "Новый текст" }]
}
```

Дальше `Context`:

1. принимает изменение, только если ключ есть в `schema`, и проверяет значение через `zod`;
2. применяет изменение по пути;
3. публикует новые данные в хранилище контекста: срабатывает `watch()`, клиентам уходит diff.

Ключ, которого нет в `schema`, этим сообщением не обновляется. Запись со стороны BFF (`set`, `replace`, `ref.set`) схему не проходит: её тип проверяет TypeScript. Какие ключи должны быть в схеме, описано на странице [Контекст](../2-concepts/context.md).

## Сообщение context-destroy

```json
{
  "type": "context-destroy",
  "target": "context-id"
}
```

Это **не** команда сразу убрать интерфейс: завершение entry и смена страницы могут приходить отдельными сообщениями.

Локальная копия контекста может ещё какое-то время оставаться на клиенте; подробности — в [Жизненном цикле контекста](context-lifecycle.md).

## Как это выглядит в коде транспорта

Транспорту на `WS` обычно всё равно, что внутри сообщения:

```ts
socket.on("message", (raw: Buffer) => {
  client.newMessage(raw.toString());
});

client.attachTransport((message) => {
  socket.send(JSON.stringify(message));
});

socket.on("close", () => {
  client.detachTransport();
  app.clientDisconnect$.next(client);
});
```

Транспорт только перевозит JSON, а разбор и передачу обработчикам выполняет matreshka. Код приложения по-прежнему пишет в `outcomingMessage$`, а `attachTransport` и `detachTransport` управляют тем, уходят ли сообщения в сокет на самом деле.

## Порядок сообщений при запуске

1. Клиент отправляет `handshake` с `applicationId`.
2. BFF отвечает `handshake` с `token` и `settings`.
3. Клиент отправляет `client-state`.
4. BFF отправляет `page`.
5. Пока страница открыта, клиент отправляет сообщения компонентов и изменения контекстов.
6. BFF отвечает `context-values`, платформенными сообщениями или новыми entry-компонентами.

## Что стоит помнить

- `target` адресует контекст, инстанс компонента или платформенную команду. Он есть только у сообщений с адресатом.
- В **командах компонентов** (от BFF к клиенту) `target` — это id инстанса, а **`payload.actionScope`** нужен для подтверждения; см. [Команды компонентов](component-actions.md). Публичные методы на BFF возвращают горячий `Observable<void>`. Подробнее — в [Component и ComponentInstance](../advanced/component-instance.md).
- Один транспорт подходит для сообщений любых типов.
- Если вы пишете свой транспорт или рантайм, ориентируйтесь на протокол, а не на реализацию клиента.

## Дальше

- [Доставка сообщений](message-delivery.md) — подтверждения получения, повторные отправки и RTT поверх базового протокола.
- [Component и ComponentInstance](../advanced/component-instance.md) — id инстансов и команды компонентов.
- [Хранилище](../2-concepts/storage.md) — клиентское хранилище, которое приходит в `client-state`.
