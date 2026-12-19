# Первое приложение

Минимальный BFF без шаблона: одна страница на адресе `/`, настройки клиента и сервер WebSocket, к которому подключается браузер. Пакеты к этому моменту уже установлены — см. [Ручную установку](local-setup.md).

В итоге получится четыре файла:

```text
src/
  matreshka-instance.ts   # экземпляр приложения и маршруты
  pages/home-page.ts      # страница
  client-settings.ts      # настройки клиента
  server.ts               # WebSocket-сервер
```

## Экземпляр приложения

```ts
// src/matreshka-instance.ts
import { bootServerComponents } from "@matreshka/bff/components";
import { Matreshka, bootCore } from "@matreshka/bff/core";
import { HomePage } from "./pages/home-page";

export const app = new Matreshka();

app.router.addPage("/", async () => new HomePage());

bootCore(app);
bootServerComponents(app);
```

`bootCore` включает разбор входящих сообщений клиента. `bootServerComponents` следит за тем, какой адрес открыт у клиента, и отправляет ему нужную страницу.

`app.router.addPage` связывает адрес со страницей. Вторым аргументом передаётся асинхронная функция: она создаёт новый экземпляр страницы при каждом переходе. Параметры в адресе и проверки доступа описаны в [Роутинге](../2-concepts/routing.md).

## Страница

```ts
// src/pages/home-page.ts
import { Page, text } from "@matreshka/bff/components";

export class HomePage extends Page {
  protected title() {
    return "Главная";
  }

  protected content() {
    return [text("Привет из matreshka")];
  }
}
```

Страница с данными, формой и обработчиками показана в [README документации](../README.md).

## Настройки клиента

Сразу после подключения BFF отправляет клиенту настройки приложения: название, шрифты и цвета. Один BFF может обслуживать несколько приложений, поэтому настройки выбираются функцией по `applicationId` клиента.

```ts
// src/client-settings.ts
import type { ClientSettings } from "@matreshka/bff/core";

export const clientSettings: ClientSettings = {
  appName: "Demo",
  fonts: {
    faces: {
      inter: { family: "Inter" },
    },
    stacks: {
      list: {
        body: { entries: ["inter"], fontSize: 16 },
      },
      default: "body",
    },
  },
  colors: {
    registry: [],
    default: {},
  },
};

export function resolveClientSettings(_applicationId: string): ClientSettings {
  return clientSettings;
}
```

Иконки, цветовые токены и остальные поля описаны в справочнике [Настройки клиента](../3-api/client-settings.md).

## WebSocket-сервер

Фреймворк matreshka сам не открывает порт. Вы поднимаете сервер WebSocket (здесь — пакет `ws`) и для каждого подключения связываете сокет с объектом клиента `Client`.

```ts
// src/server.ts
import { WebSocketServer } from "ws";
import { resolveClientSettings } from "./client-settings";
import { app } from "./matreshka-instance";

const wss = new WebSocketServer({ port: 3001 });

wss.on("connection", (socket, req) => {
  const query = req.url?.includes("?") ? req.url.split("?")[1] : "";
  const params = new URLSearchParams(query);
  const client = app.getClient(params);

  socket.on("message", (message: Buffer) => {
    client.newMessage(message.toString());
  });

  client.attachTransport((message) => {
    socket.send(JSON.stringify(message));
  });

  socket.on("close", () => {
    client.detachTransport();
    app.clientDisconnect$.next(client);
  });

  app.initClient(client, params, resolveClientSettings);
});
```

Что делает каждый вызов:

- `app.getClient(params)` возвращает клиента. Если в адресе подключения есть `token`, это переподключение, и возвращается уже существующий клиент со всем его состоянием. Иначе создаётся новый.
- `client.newMessage` передаёт в BFF входящее сообщение.
- `client.attachTransport` задаёт функцию, через которую BFF отправляет сообщения клиенту.
- `client.detachTransport` и `app.clientDisconnect$` сообщают BFF, что соединение закрыто. Клиент удаляется не сразу, а по таймауту, чтобы успел переподключиться.
- `app.initClient` проводит рукопожатие: проверяет версию протокола и отправляет настройки, которые вернула `resolveClientSettings`.

Вместо WebSocket можно использовать SSE. Этот вариант и подробности переподключения описаны в [Эксплуатации](../architecture/operations.md); для первого экрана они не нужны.

## Проверка

1. Запустите `server.ts`, например через `npx tsx src/server.ts`.
2. Запустите клиент с адресом `ws://127.0.0.1:3001` в `config.json` — см. [Клиент из npm](client-from-npm.md).
3. Откройте клиент в браузере. Должна появиться строка «Привет из matreshka BFF».

Отдельно запрашивать страницу не нужно: клиент сообщает BFF текущий адрес, и BFF сам отправляет подходящую страницу.

## Дальше

- [Клиент из npm](client-from-npm.md) — как поставить и раздавать клиент.
- [Основные понятия](../2-concepts/README.md) — контексты, события, раскладка и остальное.
