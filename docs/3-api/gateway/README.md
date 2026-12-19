# Gateway

`@matreshka/gateway` нужен, когда несколько BFF работают за одной точкой входа. Клиенты подключаются к gateway, а он по первому сообщению клиента решает, на какой BFF отправить сессию, и дальше просто пересылает сообщения в обе стороны. Если у вас один BFF, gateway не нужен.

Gateway не привязан к транспорту: клиентов можно принимать по WebSocket, SSE или как-то иначе — это решает ваш код вокруг gateway. Связь gateway с BFF между разными процессами пока в разработке; в пакете есть логика жизненного цикла через `connectBff` и `BffConnection`.

```text
Клиент  ←— протокол matreshka —→  Gateway  ←— BffConnection —→  BFF
```

## Пример

```ts
import { Gateway } from "@matreshka/gateway";

const gateway = new Gateway({
  bffServers: [
    { id: "1", secret: "secret-one", applicationIds: ["app-a.example.com"] },
    { id: "2", secret: "secret-two", applicationIds: ["app-b.example.com"] },
  ],
});
```

Клиент приложения `app-a.example.com` попадёт на BFF `1`, клиент `app-b.example.com` — на BFF `2`. Как подключить к gateway сами BFF и клиентов, описано в статье [Подключение BFF к gateway](bff-integration.md).

## Участники

| Участник                     | Роль                                                                                                                  |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Клиент                       | Подключается к gateway так же, как к BFF, и обменивается обычными сообщениями matreshka                               |
| Gateway (`@matreshka/gateway`) | Принимает клиентов, проверяет BFF по токену, направляет сессии на нужный BFF и помнит токены для переподключения    |
| BFF (`@matreshka/bff`)       | Регистрируется в gateway через `connectBff` и получает `BffConnection` с событиями клиентских сессий                  |

## Что gateway читает сам

Клиент и BFF общаются тем же протоколом matreshka, что и без gateway. Gateway разбирает только три вещи:

1. **Рукопожатие клиента** (handshake) — берёт из него `applicationId` и выбирает BFF по конфигурации.
2. **Рукопожатие BFF** — сохраняет токен клиента, чтобы при переподключении сразу найти нужный BFF.
3. **Проверку BFF** — токен вида `{id}:{секрет}` и версию пакета `@matreshka/bff`.

Всё остальное — страницы, контексты, события компонентов — gateway пересылает как есть, не разбирая.

## Настройка

### Список BFF

У каждого BFF в `bffServers`:

- `id` и `secret` — из них складывается токен BFF, например `1:secret-one`;
- `applicationIds` — приложения, которые обслуживает этот BFF. Если поле не задано, значение берётся из `APPLICATION_ID_MAP`.

Список можно менять без перезапуска: `addBffServerConfig`, `updateBffServerConfig`, `removeBffServerConfig`.

### Наблюдение за состоянием

- `activeBffs$` — список подключённых BFF.
- `clientSessionCount$` — сколько клиентских сессий открыто сейчас.

## Клиенту ничего менять не нужно

Для клиента gateway выглядит как обычный BFF. Клиент так же открывает соединение, отправляет рукопожатие с `applicationId`, получает рукопожатие BFF и страницы, а при переподключении передаёт `?token=...` в адресе. Меняется только адрес в настройках клиента:

```json
{
  "url": "ws://127.0.0.1:3002"
}
```

Устройство протокола описано в разделе [Протокол](../../architecture/protocol.md).

## Сообщения между gateway и BFF

Типы служебных сообщений описаны в пакете `@matreshka/gateway-bff-protocol`. Его версии не зависят от `@matreshka/client-bff-protocol`, в котором описаны сообщения между клиентом и BFF.

| Тип                   | `type`           | Направление    |
| --------------------- | ---------------- | -------------- |
| `ConnectedMessage`    | `connected`      | gateway → BFF  |
| `SessionOpenMessage`  | `session-open`   | gateway → BFF  |
| `ClientMessage`       | `client-message` | gateway → BFF  |
| `SessionCloseMessage` | `session-close`  | gateway → BFF  |
| `ErrorMessage`        | `error`          | gateway → BFF  |
| `BffMessage`          | `bff-message`    | BFF → gateway  |

Значения `type` собраны в перечислениях `GatewayToBffType` и `BffToGatewayType`. Сообщения — обычные объекты вида `{ type, payload }`, без классов и парсеров:

```ts
import {
  GatewayToBffType,
  isType,
  type GatewayToBffMessage,
} from "@matreshka/gateway-bff-protocol";

const connected: GatewayToBffMessage = {
  type: GatewayToBffType.Connected,
  payload: { bffId: "1", applicationIds: ["localhost:4200"] },
};

const message = JSON.parse(JSON.stringify(connected)) as GatewayToBffMessage;

if (isType(GatewayToBffType.Connected)(message)) {
  message.payload.bffId; // тип сужен до ConnectedMessage
}
```

Сообщения от gateway BFF проверяет Zod-схемой `gatewayToBffMessageSchema`.

## Дальше

- [Жизненный цикл сессий](lifecycle.md) — что происходит при подключении, переподключении и отключении.
- [Подключение BFF к gateway](bff-integration.md) — код процесса gateway и BFF.
