# Клиент из npm

Готовый клиент matreshka публикуется в npm уже собранным. Его не нужно собирать из исходников: достаточно поставить пакет, положить рядом свой `config.json` с адресом BFF и раздавать файлы как статику. Так устроен `frontend/` в шаблоне starter.

## Пакеты

| Пакет                        | Платформа                                 |
| ---------------------------- | ----------------------------------------- |
| `@matreshka/client-browser`  | Браузер и PWA                             |
| `@matreshka/client-android`  | Android (веб-часть для Capacitor)         |
| `@matreshka/client-ios`      | iOS (веб-часть для Capacitor)             |
| `@matreshka/client-telegram` | Telegram Mini App                         |
| `@matreshka/client-max`      | MAX Mini App                              |

У всех пакетов одна версия — версия клиента на момент публикации. Пакет содержит готовые статические файлы, а не JS-библиотеку: его не импортируют в код, а копируют в папку, которую раздаёт веб-сервер.

## Пример

Структура проекта:

```text
package.json
matreshka.config.json            # ваш конфиг клиента, хранится в git
scripts/sync-matreshka-client.mjs
public/                          # то, что отдаёт http-server или nginx
```

`matreshka.config.json` держите в корне проекта, а не в `node_modules`: иначе при обновлении пакета он затрётся.

Скрипт копирования (замените пакет на нужную платформу):

```js
// scripts/sync-matreshka-client.mjs
import { cp, mkdir } from "node:fs/promises";

const pkg = "node_modules/@matreshka/client-browser";
const out = "public";

await mkdir(out, { recursive: true });
await cp(pkg, out, { recursive: true });
await cp("matreshka.config.json", `${out}/assets/config.json`);
```

Чтобы копирование происходило само после каждой установки, добавьте `postinstall` в `package.json` своего проекта. В самих пакетах `@matreshka/client-*` такого скрипта нет: пакет не знает, куда вы раздаёте файлы.

```json
{
  "scripts": {
    "sync:client": "node scripts/sync-matreshka-client.mjs",
    "postinstall": "npm run sync:client",
    "start:client": "npx http-server public -p 8080"
  }
}
```

Создайте конфиг из примера в пакете и поставьте клиент:

```bash
npm install @matreshka/client-browser
cp node_modules/@matreshka/client-browser/assets/config.ws.example.json matreshka.config.json
npm run sync:client
npm run start:client
```

После этого `public/` содержит клиент, а `public/assets/config.json` указывает на ваш BFF. При следующих `npm install` и смене версии пакета `postinstall` обновит `public/` сам. Запускать `npm run sync:client` вручную нужно, только если вы поправили `matreshka.config.json` или в CI отключены скрипты `postinstall`.

Вместо `http-server` подойдёт любой статический хостинг или nginx с корнем в `public/`. Отдельно подкладывать `config.json` в nginx не нужно: скрипт уже скопировал его в `public/assets/`.

## config.json

Клиент при запуске загружает `GET /assets/config.json` с того же адреса, откуда раздаётся. Внутри пакета этого файла нет, есть только примеры `assets/config.ws.example.json` и `assets/config.sse.example.json`.

Подключение по WebSocket:

```json
{
  "source": {
    "type": "ws",
    "params": {
      "url": "ws://127.0.0.1:3001"
    }
  },
  "debug": false
}
```

Подключение по SSE. Адрес один: браузер получает сообщения через `EventSource` (GET-запрос), а свои сообщения отправляет POST-запросами на тот же адрес.

```json
{
  "source": {
    "type": "sse",
    "params": {
      "url": "https://127.0.0.1:3001/sse"
    }
  },
  "debug": false
}
```

## Версия клиента под ваш BFF

Клиент и BFF должны быть собраны с одной версией `@matreshka/client-bff-protocol` — она передаётся в рукопожатии как `protocolVersion`. Чтобы не подбирать номера вручную, при публикации на `@matreshka/bff` и на каждый клиентский пакет ставится npm-тег `client-bff-protocol-<версия>`.

Узнайте версию протокола у своего BFF:

```bash
npm ls @matreshka/client-bff-protocol
# или
node -p "require('@matreshka/bff/package.json').dependencies['@matreshka/client-bff-protocol']"
```

Поставьте клиент под ту же версию (пример для `0.8.0`):

```bash
npm install @matreshka/client-browser@client-bff-protocol-0.8.0
```

Посмотреть, какая версия клиента стоит за тегом:

```bash
npm view @matreshka/client-browser@client-bff-protocol-0.8.0 version
```

## Дальше

- [Первое приложение](first-app.md) — BFF, к которому подключается клиент.
- [Обновление пакетов](updating.md) — как обновлять BFF и клиент вместе.
- [Политика версий](../3-api/versioning.md) — как нумеруются пакеты и протокол.
- [Ручная установка](local-setup.md) — запуск клиента из исходников.
