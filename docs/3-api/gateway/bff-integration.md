# Подключение BFF к gateway

BFF регистрируется в gateway вызовом `connectBff` и получает `BffConnection` — объект с событиями клиентских сессий и методом отправки сообщений клиенту. Сейчас так работает сценарий, когда gateway и BFF запущены в одном процессе.

Для отдельного процесса gateway у BFF есть `Matreshka.connectGateway(url, token, resolveClientSettings)` — он подключается к gateway по WebSocket. Связь между процессами пока развивается.

## Пример

```ts
import { Gateway } from "@matreshka/gateway";

const gateway = new Gateway({
  bffServers: [
    { id: "1", secret: "dev-secret", applicationIds: ["localhost:4200"] },
  ],
});

const result = gateway.connectBff({ token: "1:dev-secret", version: "0.9.0" });

if (!result.ok) {
  throw new Error(result.error);
}

const bff = result.bff;

bff.incomingFromClients$.subscribe(({ client, message }) => {
  // message — строка с сообщением протокола matreshka
});
```

Токен складывается из `id` и `secret` в конфигурации: `1:dev-secret`. В `version` передаётся версия пакета `@matreshka/bff`.

## Что есть у `BffConnection`

| Поле или метод                  | Назначение                                         |
| ------------------------------- | -------------------------------------------------- |
| `linkedClients`                 | Клиентские сессии, привязанные к этому BFF         |
| `clientOpened$`                 | Клиент подключился или переподключился (`{ client, reconnectToken? }`) |
| `incomingFromClients$`          | Сообщение от клиента (`{ client, message }`)       |
| `clientClosed$`                 | Клиент отключился                                  |
| `disconnect$`                   | BFF отключён от gateway                            |
| `sendToClient(client, message)` | Отправить сообщение клиенту                        |
| `disconnect()`                  | Отключить BFF и закрыть все его сессии             |

Порядок событий описан в статье [Жизненный цикл сессий](lifecycle.md).

## Процесс gateway с WebSocket для клиентов

Gateway сам не открывает порт. Соединения клиентов принимает ваш код — например, WebSocket-сервер на пакете `ws`:

```ts
import { Gateway } from "@matreshka/gateway";
import { WebSocketServer } from "ws";

const gateway = new Gateway({
  bffServers: [
    {
      id: "1",
      secret: "dev-secret",
      applicationIds: ["localhost:4200", "127.0.0.1:4200"],
    },
  ],
});

gateway.connectBff({ token: "1:dev-secret", version: "0.9.0" });

const clientServer = new WebSocketServer({ port: 3002 });

clientServer.on("connection", (socket, request) => {
  const params = new URLSearchParams(request.url?.split("?")[1] ?? "");
  const client = gateway.connectClient({
    reconnectToken: params.get("token") ?? undefined,
  });

  const subscription = client.outgoingToClient$.subscribe((raw) =>
    socket.send(raw),
  );
  socket.on("message", (data) => client.handleMessage(data.toString()));
  socket.on("close", () => {
    subscription.unsubscribe();
    client.close();
  });
});
```

Без любой из этих трёх связок сессия работать не будет:

- `outgoingToClient$` — сообщения, которые нужно отправить клиенту;
- `handleMessage` — передать gateway сообщение от клиента;
- `close()` — сообщить gateway, что соединение закрыто.

После рукопожатия клиента поле `client.bff` указывает на `BffConnection`, который обслуживает сессию.

## Несколько BFF

Gateway выбирает BFF по `applicationId` из рукопожатия клиента:

```ts
const gateway = new Gateway({
  bffServers: [
    { id: "1", secret: "secret-one", applicationIds: ["app-a.example.com"] },
    { id: "2", secret: "secret-two", applicationIds: ["app-b.example.com"] },
  ],
});
```

Каждый BFF подключается со своим токеном: `1:secret-one` и `2:secret-two`.

Новый BFF можно добавить без перезапуска gateway:

```ts
gateway.addBffServerConfig({
  id: "3",
  secret: "secret-three",
  applicationIds: ["staging.example.com"],
});
```

## Дальше

- [Жизненный цикл сессий](lifecycle.md) — подключение, переподключение и отключение.
- [Gateway](README.md) — назначение и настройка.
