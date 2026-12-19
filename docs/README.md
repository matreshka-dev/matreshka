# Документация matreshka

Фреймворк matreshka реализует server-driven UI: интерфейс целиком описывается на сервере, а клиент только отображает его и сообщает серверу о действиях пользователя.

Вы пишете на TypeScript серверную часть приложения — BFF (backend for frontend). В ней находятся страницы, их разметка, состояние и обработчики событий. Готовый универсальный клиент (браузер, Android, iOS) подключается к BFF по WebSocket, получает дерево компонентов и перерисовывает его, когда меняются данные. Писать и пересобирать клиент под каждую новую страницу не нужно.

```text
Клиент (браузер, Android, iOS)  ←— WebSocket / SSE —→  BFF на @matreshka/bff
```

[Сайт](https://matreshka.dev/) · [npm](https://www.npmjs.com/org/matreshka) · [Telegram-канал](https://t.me/matreshkadev) · [Связаться с автором](https://t.me/DmitriyTretyakov)

## Как выглядит страница

Ниже — полностью рабочая страница чата. Все пользователи видят общую историю сообщений, а у каждого есть своё поле ввода.

```ts
import {
  Page,
  button,
  column,
  forEach,
  form,
  text,
  textInput,
} from "@matreshka/bff/components";
import { createContext } from "@matreshka/bff/core";
import { z } from "zod";

type Message = { id: string; text: string };

// Общий контекст: создан один раз на уровне модуля, поэтому един для всех клиентов.
// persistent — не удалять его, даже когда не осталось ни одного подключённого клиента.
const sharedChat = createContext({
  persistent: true,
  data: async (): Promise<{ history: Message[] }> => ({ history: [] }),
});

// Контекст страницы: свой у каждого открытого экрана.
function createPageChatContext() {
  return createContext({
    preload: true,
    schema: z.object({ draft: z.string() }),
    data: async (): Promise<{ draft: string }> => ({ draft: "" }),
  });
}

export class ChatPage extends Page {
  private readonly page = createPageChatContext();

  private readonly send = async () => {
    const value = this.page.get("draft").trim();
    if (!value) return;

    sharedChat.set({
      history: [
        ...sharedChat.get("history"),
        { id: crypto.randomUUID(), text: value },
      ],
    });
    this.page.set({ draft: "" });
  };

  title() {
    return "Чат";
  }

  async boot() {
    await Promise.all([sharedChat.init(), this.page.init()]);
  }

  protected content() {
    return [
      column({ gap: 12 }, [
        forEach({
          ref: sharedChat.ref("history"),
          track: (item) => item.id,
          generator: ({ ref: item }) => text(item.ref("text")),
        }),
        form({ onSubmit: [this.send] }, [
          textInput(this.page.ref("draft")),
          button({ onClick: [this.send] }, [text("Отправить")]),
        ]),
      ]),
    ];
  }
}
```

Страница подключается к маршруту одной строкой:

```ts
app.router.addPage("/chat", async () => new ChatPage());
```

Что здесь происходит:

- **Страница** — класс, унаследованный от `Page`. `title()` задаёт заголовок, `content()` возвращает дерево компонентов, `boot()` вызывается до первой отправки страницы клиенту — здесь загружаются данные.
- **Компоненты** — функции вроде `column`, `text`, `textInput`, `button`. Это не HTML: BFF сериализует дерево и отправляет его клиенту, а клиент отображает его родными для платформы элементами.
- **Контекст** (`createContext`) — состояние, которое BFF синхронизирует с клиентом. `sharedChat` создан один раз на уровне модуля и общий для всех пользователей, поэтому новое сообщение сразу появляется у всех; флаг `persistent` не даёт серверу удалить историю, когда все ушли. Контекст `page` создаётся заново для каждого экрана и хранит черновик конкретного пользователя.
- **Ссылки на данные** (`ref`) — разметка получает не значение, а ссылку на поле контекста. Когда поле меняется, клиент перерисовывает только связанные компоненты; страницу заново отправлять не нужно.
- **Схема** (`schema`) — описывает, какие поля клиент может менять сам. Поле `draft` есть в схеме, поэтому ввод в `textInput` сразу записывается в контекст. В `history` клиент писать не может — её меняет только сервер в обработчике `send`.
- **Обработчики** — обычные асинхронные функции на сервере. Они читают и меняют контексты через `get` и `set`, а клиент получает только изменения.

## Agent Skills и starter

Быстрее всего начать с шаблона [matreshka-dev/starter](https://github.com/matreshka-dev/starter): в нём уже настроены NestJS-бэкенд с matreshka, браузерный клиент, Docker и тема. Склонируйте его, запустите — и можно писать первую страницу.

Если вы пишете код вместе с AI-агентом (Cursor и другие), установите набор скиллов matreshka:

```bash
npx skills add matreshka-dev/agents--skill
```

Скиллы подсказывают агенту соглашения фреймворка: как создавать контексты, строить формы, раскладку, маршруты и чего делать не стоит. Подробнее — [Agent Skills](1-install/agent-skills.md).

## С чего начать

Выберите раздел по своей ситуации.

| Ситуация                                                            | Раздел                                          |
| ------------------------------------------------------------------- | ----------------------------------------------- |
| Начинаете новый проект на matreshka                                 | [1. Установка и настройка](1-install/README.md) |
| Пришли в готовый проект и хотите понять, как всё устроено           | [2. Основные понятия](2-concepts/README.md)     |
| Уже знакомы с matreshka и ищете конкретный API или рецепт           | [3. API и рецепты](3-api/README.md)             |
| Нужны тонкие сценарии: инстансы компонентов, уничтожение контекстов | [Для опытных](advanced/README.md)               |
| Разрабатываете саму matreshka                                       | [Архитектура](architecture/README.md)           |

Разделы для опытных и по архитектуре при первом знакомстве читать не нужно.

## Пакеты

| Пакет                             | Назначение                                             |
| --------------------------------- | ------------------------------------------------------ |
| `@matreshka/bff`                  | Рантайм BFF: компоненты, страницы, маршруты, контексты |
| `@matreshka/client-bff-protocol`  | Типы сообщений между клиентом и BFF                    |
| `@matreshka/client-browser` и др. | Готовый клиент для своей платформы                     |
| `@matreshka/gateway`              | Необязательно: единая точка входа для нескольких BFF   |
| `@matreshka/shared`               | Внутренние утилиты; приходит вместе с `@matreshka/bff` |

Версии пакетов и совместимость клиента с BFF — [Политика версий](3-api/versioning.md).
