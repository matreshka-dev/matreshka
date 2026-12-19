# Обновление пакетов

BFF и клиент обновляются вместе так, чтобы у них осталась одна версия протокола — пакета `@matreshka/client-bff-protocol`. Именно её клиент передаёт в рукопожатии как `protocolVersion`.

Версии `@matreshka/bff` и `@matreshka/client-*` не обязаны совпадать ни друг с другом, ни с версией протокола. Исправления интерфейса, изменения компонентов и рантайма часто выходят без новой версии протокола, и совместимость не ломается. Версию протокола меняют, только когда вышел новый `@matreshka/client-bff-protocol` и вы готовы перейти на него сразу и в BFF, и в клиенте.

## Пример

Обновить BFF и клиент, оставив прежнюю версию протокола (здесь `0.8.0`; узнать свою — `npm ls @matreshka/client-bff-protocol`):

```bash
npm install @matreshka/bff@client-bff-protocol-0.8.0
npm install @matreshka/client-browser@client-bff-protocol-0.8.0
```

Для другой платформы замените `client-browser` на `client-android`, `client-ios`, `client-telegram` или `client-max`.

После установки перезапустите BFF. Файлы клиента обновятся скриптом `postinstall` — см. [Клиент из npm](client-from-npm.md).

## Теги совместимости

При публикации на `@matreshka/bff` и на каждый `@matreshka/client-*` ставится npm-тег:

```text
client-bff-protocol-<версия протокола>
```

Например, для протокола `0.8.0`:

```text
client-bff-protocol-0.8.0 → @matreshka/bff@0.40.0
client-bff-protocol-0.8.0 → @matreshka/client-browser@0.29.0
```

По тегу ставится совместимая пара BFF и клиента без ручного подбора номеров. При каждой новой публикации тег переносится на свежие версии с тем же протоколом, поэтому повторная установка по тегу забирает последние совместимые пакеты. Сам `@matreshka/client-bff-protocol` при этом переустанавливать не нужно.

У `@matreshka/bff` есть ещё теги `gateway-bff-protocol-<версия>` для совместимости с gateway; здесь они не рассматриваются.

Даже при той же версии протокола новая версия `@matreshka/bff` может потребовать правок в коде вашего приложения: у неё свой semver, и minor- или major-релиз может менять API.

## Переход на последний протокол

Если готовы принять последнюю версию протокола из npm:

```bash
PROTOCOL=$(npm view @matreshka/client-bff-protocol version)
npm install @matreshka/bff@client-bff-protocol-$PROTOCOL
npm install @matreshka/client-bff-protocol@$PROTOCOL
npm install @matreshka/client-browser@client-bff-protocol-$PROTOCOL
```

Если последняя версия совпадает с той, что уже стоит, это то же самое, что обновление без смены протокола. Если нет — обновляйте BFF и клиент вместе, иначе рукопожатие не пройдёт и клиент не получит настройки.

Новая версия протокола может содержать несовместимые изменения. Тогда одной установки пакетов мало: придётся поправить код BFF-приложения. Сверьтесь с [Политикой версий](../3-api/versioning.md) и примечаниями к релизам.

Команду `npm view @matreshka/client-bff-protocol version` используйте только здесь: она показывает последнюю версию в npm, а не ту, что стоит в проекте.

## Конкретная версия протокола

Чтобы зафиксировать версию или откатиться, укажите её явно:

```bash
npm install @matreshka/bff@client-bff-protocol-0.8.0
npm install @matreshka/client-bff-protocol@0.8.0
npm install @matreshka/client-browser@client-bff-protocol-0.8.0
```

Какие теги есть у BFF и какие версии за ними стоят:

```bash
npm view @matreshka/bff dist-tags
npm view @matreshka/bff@client-bff-protocol-0.8.0 version
npm view @matreshka/client-browser@client-bff-protocol-0.8.0 version
```

## Как узнать версию протокола у BFF

У установленного пакета:

```bash
npm ls @matreshka/client-bff-protocol
# или
node -p "require('@matreshka/bff/package.json').dependencies['@matreshka/client-bff-protocol']"
```

У любой версии BFF в npm, без установки:

```bash
npm view @matreshka/bff@0.40.0 dependencies.@matreshka/client-bff-protocol
```

Или найдите в `dist-tags` тег `client-bff-protocol-*`, который указывает на вашу версию BFF:

```bash
npm view @matreshka/bff version
npm view @matreshka/bff dist-tags
```

## Мобильные приложения

Приложения для iOS и Android, собранные через Capacitor, обновляют веб-часть сами: нативный плагин скачивает `@matreshka/client-ios` или `@matreshka/client-android` по тегу совместимости. При несовместимой `protocolVersion` обновление ставится принудительно, а при совместимой или при новой сборке клиента под тот же протокол — в фоне. Подробнее — [Обновление мобильного клиента](../architecture/mobile-client-ota.md).

## Дальше

- [Клиент из npm](client-from-npm.md) — как устроена раздача клиента.
- [Политика версий](../3-api/versioning.md) — semver пакетов и порядок релизов.
