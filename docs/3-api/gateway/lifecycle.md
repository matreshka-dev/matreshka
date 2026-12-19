# Жизненный цикл сессий

В gateway живут два независимых вида подключений: клиент с gateway и BFF с gateway. Клиентскую сессию открывает ваш код, который принимает соединения (например, WebSocket-сервер). BFF регистрируется через `connectBff` и получает `BffConnection` с событиями сессий.

## Подключение BFF

```mermaid
sequenceDiagram
  participant BFF
  participant Gateway

  BFF->>Gateway: connectBff({ token, version })
  Gateway->>Gateway: проверка токена
  alt токен верный
    Gateway->>BFF: { ok: true, bff: BffConnection }
  else токен неверный
    Gateway->>BFF: { ok: false, error }
  end

  loop пока BFF подключён
    Gateway->>BFF: clientOpened$ / incomingFromClients$ / clientClosed$
    BFF->>Gateway: sendToClient(client, message)
  end

  BFF->>Gateway: bff.disconnect() или повторный connectBff
  Gateway->>Gateway: закрыть сессии клиентов этого BFF
```

1. BFF вызывает `gateway.connectBff({ token, version })`.
2. Gateway сверяет токен со списком `bffServers`.
3. Если всё верно, BFF получает `BffConnection` с потоками событий и методом `sendToClient`.
4. Пока BFF подключён, gateway передаёт ему события клиентских сессий.
5. `bff.disconnect()` или повторный `connectBff` с тем же `id` закрывает прежнее подключение вместе со всеми его клиентскими сессиями.

## Новый клиент

```mermaid
sequenceDiagram
  participant Client as Клиент
  participant Gateway
  participant BFF

  Client->>Gateway: открывает соединение
  Gateway->>Gateway: connectClient()

  Client->>Gateway: рукопожатие { applicationId }
  Gateway->>Gateway: выбор BFF по applicationId
  Gateway->>BFF: clientOpened$
  Gateway->>BFF: incomingFromClients$ (рукопожатие)

  BFF->>Gateway: sendToClient (рукопожатие BFF)
  Gateway->>Gateway: сохранить токен клиента
  Gateway->>Client: рукопожатие BFF

  Client->>Gateway: client-state
  Gateway->>BFF: incomingFromClients$
  BFF->>Gateway: sendToClient (страница, контексты…)
  Gateway->>Client: пересылка без изменений
```

1. Код, принимающий соединения, вызывает `gateway.connectClient()`.
2. Первое сообщение клиента — рукопожатие. Gateway читает из него `applicationId` и привязывает сессию к BFF.
3. BFF получает событие в `clientOpened$`, создаёт клиента и отвечает своим рукопожатием.
4. Gateway запоминает токен клиента из рукопожатия BFF — он понадобится при переподключении.
5. Дальше все сообщения идут через `incomingFromClients$` и `sendToClient`.

Если для `applicationId` нет подключённого BFF, gateway закрывает клиентскую сессию.

## Переподключение клиента

```mermaid
sequenceDiagram
  participant Client as Клиент
  participant Gateway
  participant BFF

  Client->>Gateway: соединение с ?token=client-token-123
  Gateway->>Gateway: connectClient({ reconnectToken })
  Gateway->>Gateway: поиск BFF по токену
  Gateway->>BFF: clientOpened$ { client, reconnectToken }

  BFF->>Gateway: sendToClient (app-reconnect-info или app-reload)
  Gateway->>Client: пересылка без изменений
```

Отличия от новой сессии:

- Клиент передаёт токен в адресе (`?token=...`) и не отправляет рукопожатие — так же, как при прямом подключении к BFF (см. [Протокол](../../architecture/protocol.md)).
- Gateway сразу находит BFF по сохранённому токену.
- BFF получает `reconnectToken` в событии `clientOpened$` и по нему находит прежнего клиента.

## Отключение клиента

```mermaid
sequenceDiagram
  participant Client as Клиент
  participant Gateway
  participant BFF

  Client-xGateway: соединение закрыто
  Gateway->>Gateway: client.close()
  Gateway->>BFF: clientClosed$ { client }
  Note over Gateway: токен клиента удаляется
```

Когда соединение клиента закрывается, ваш код должен вызвать `client.close()` у объекта `ClientConnection`, который вернул `connectClient`. Иначе gateway не узнает, что сессия завершилась.

## Сводка

| Событие                          | Кто начинает   | Что делает gateway                                                        |
| -------------------------------- | -------------- | ------------------------------------------------------------------------- |
| Соединение клиента открыто       | Клиент         | `connectClient`                                                           |
| Рукопожатие клиента              | Клиент         | Выбирает BFF по `applicationId`, отправляет `clientOpened$`, пересылает   |
| Сообщение клиента                | Клиент         | Передаёт в `incomingFromClients$`                                         |
| Ответ BFF                        | BFF            | Отправляет клиенту; из рукопожатия BFF сохраняет токен                    |
| Соединение клиента закрыто       | Клиент         | Отправляет `clientClosed$`, удаляет токен                                 |
| BFF отключился                   | BFF или gateway | Закрывает все сессии этого BFF                                           |
| Переподключение клиента          | Клиент         | Находит BFF по токену, отправляет `clientOpened$` с `reconnectToken`      |

## Дальше

- [Подключение BFF к gateway](bff-integration.md) — код процесса gateway и BFF.
- [Gateway](README.md) — назначение и настройка.
