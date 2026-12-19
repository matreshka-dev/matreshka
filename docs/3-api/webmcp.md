# WebMCP

WebMCP позволяет ИИ-агенту в браузере работать с открытым интерфейсом приложения: получать данные, заполнять формы, открывать диалоги, вызывать команды устройства.

Такие действия называются инструментами (tools). Вы объявляете их на BFF, клиент сообщает о них браузерному агенту, а когда агент вызывает инструмент, запрос приходит на BFF и выполняет функцию `execute`.

## Пример

```ts
import {
  Page,
  text,
  webMcpTool,
  WebMcpToolAnnotation,
} from "@matreshka/bff/components";

export class OrdersPage extends Page {
  protected title() {
    return "Заказы";
  }

  protected content() {
    return [text("Список заказов")];
  }

  protected tools() {
    return [
      webMcpTool({
        name: "get_order_status",
        description: "Показывает текущий статус заказа",
        annotations: [WebMcpToolAnnotation.ReadOnlyHint],
        execute: async () => "Заказ №123 находится в пути.",
      }),
    ];
  }
}
```

Пока страница открыта, агент видит её инструменты. Когда страница закрывается, клиент их убирает.

У инструмента есть поля:

| Поле          | Назначение                                                            |
| ------------- | --------------------------------------------------------------------- |
| `name`        | Уникальное имя, по которому агент выбирает действие                   |
| `description` | Зачем и когда вызывать инструмент                                     |
| `inputSchema` | Zod-схема аргументов, если они нужны                                  |
| `execute`     | Асинхронная функция на BFF; возвращает текст для агента               |
| `annotations` | Подсказки о характере действия                                        |
| `conditions`  | Условия, при которых инструмент доступен                              |

`webMcpTool({ ... })` и `new WebMcpTool({ ... })` создают одинаковый объект; рекомендуется функция.

## Где объявлять инструменты

**На странице** — метод `tools()`, как в примере выше.

**В диалоге или поповере** — поле `tools` в конфигурации. Инструменты доступны, пока диалог или поповер открыт:

```ts
dialog({
  tools: [
    webMcpTool({
      name: "confirm_order",
      description: "Подтверждает оформление заказа",
      annotations: [WebMcpToolAnnotation.ConsequentialHint],
      execute: async () => "Заказ подтверждён.",
    }),
  ],
  content: [text("Подтвердите оформление заказа")],
});
```

**Глобально, на платформе клиента** — если действие нужно независимо от открытой страницы:

```ts
import { currentClientPlatform } from "@matreshka/bff/platforms";
import { firstValueFrom } from "rxjs";

await firstValueFrom(
  currentClientPlatform().setTools([
    webMcpTool({
      name: "get_app_version",
      description: "Возвращает версию приложения",
      execute: async () => "Версия 1.4.0",
    }),
  ]),
);
```

`setTools()` заменяет весь список глобальных инструментов; `[]` убирает их. Инструменты открытой страницы и диалогов при этом остаются. Текущий глобальный список возвращает `getTools()`.

## Имя инструмента

По имени агент в первую очередь выбирает действие, поэтому оно должно быть коротким и описывать конкретное действие. Допустимы латинские буквы, цифры, дефис и подчёркивание: после обрезки пробелов по краям имя должно подходить под `/^[A-Za-z0-9_-]+$/`.

```ts
name: "get_order_status"; // подходит
name: "get-order-status"; // подходит
name: "fillNote2"; // подходит

name: "Получить статус"; // не подходит: кириллица и пробел
name: "get order status"; // не подходит: пробел
name: "order.status"; // не подходит: точка
```

Не давайте одинаковые имена инструментам, доступным одновременно. В браузере имя должно быть уникальным, поэтому при совпадении клиент добавит суффикс: `save`, `save_2`, `save_3`. Агенту будет сложнее понять, какой вариант нужен.

## Аргументы

Если агенту нужно передать данные, задайте `inputSchema` на **Zod 4**:

```ts
import { z } from "zod";

webMcpTool({
  name: "add_todo",
  description: "Добавляет задачу в список дел",
  inputSchema: z.object({
    text: z.string().describe("Текст новой задачи."),
  }),
  execute: async (input) => `Задача «${input.text}» добавлена.`,
});
```

TypeScript выводит тип `input` из схемы — здесь `{ text: string }`. Matreshka превращает схему в JSON Schema и передаёт агенту. При вызове BFF проверяет аргументы по схеме: если они не подходят, `execute` не запускается, а агент получает сообщение об ошибке. Без `inputSchema` `execute` вызывается без аргументов.

### Как описывать поля

Тип сам по себе мало что говорит агенту: `z.number()` не объясняет, какое число соответствует нужному пункту интерфейса. В `.describe()` пишите смысл значения и допустимые варианты. Берите те же значения и подписи, что видит пользователь: начальные данные контекста, поля ввода с тем же `ref`, обработчики, подписи и варианты выбора рядом.

Что писать в зависимости от типа поля:

- **Идентификатор или перечисление** — список допустимых значений с подписями. Если варианты известны заранее, ограничьте их через `z.literal`: в JSON Schema попадёт `enum`, и агент не выберет произвольное значение.
- **Число** — назначение, единица измерения, минимум, максимум, шаг.
- **Строка** — что именно передать и в каком формате. Если это обычный текст, так и скажите, чтобы агент не принял его за идентификатор.
- **Дата и время** — формат; если нужен ISO 8601 с часовым поясом, напишите это явно.
- **Boolean** — что значат `true` и `false` понятными пользователю словами.

`description` инструмента отвечает на вопрос «зачем и когда вызывать действие», `.describe()` поля — «какое значение передать». Не пишите в описаниях про контекст, BFF и `ref`: агенту это не поможет.

### Пример: выбор варианта из списка

На странице есть выбор «Тип доставки». Пользователь видит подписи, а в контексте хранится числовой `typeId`.

```ts
const deliveryTypes = [
  { id: 1, label: "Курьер" },
  { id: 2, label: "Самовывоз" },
  { id: 3, label: "Пункт выдачи" },
] as const;

const typeIds = deliveryTypes.map((item) => item.id);
const typeIdOptions = deliveryTypes
  .map((item) => `${item.id} — «${item.label}»`)
  .join("; ");

webMcpTool({
  name: "set_delivery_type",
  description: "Выбирает тип доставки. Заказ при этом не оформляется.",
  inputSchema: z.object({
    typeId: z
      .literal(typeIds)
      .describe(`Тип доставки. Допустимые значения: ${typeIdOptions}.`),
  }),
  execute: async (input) => {
    await lastValueFrom(this.context.set({ typeId: input.typeId }));
    const label = deliveryTypes.find((item) => item.id === input.typeId)?.label;
    return `Выбран тип доставки «${label}».`;
  },
});
```

Описание связывает число с подписью в интерфейсе. Один и тот же массив `deliveryTypes` используется и для списка на экране, и для схемы инструмента, поэтому они не разойдутся.

Для сравнения — неудачный вариант: имя `"Выбрать тип"` не проходит проверку, `description: "Ставит тип"` ничего не объясняет, а `typeId: z.number()` не говорит, какие значения допустимы.

## Подсказки о характере действия

Поле `annotations` сообщает агенту и браузеру, что делает инструмент. Подсказки можно не указывать; неуказанная считается выключенной.

| Подсказка              | Когда использовать                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `ReadOnlyHint`         | Инструмент только читает данные, например получает статус заказа                     |
| `UntrustedContentHint` | Результат содержит непроверенные данные, например текст пользовательского комментария |
| `ConsequentialHint`    | Значимое действие: оплата, удаление данных, бронирование                             |
| `Debugging`            | Инструмент для отладки, а не для обычной работы пользователя                         |

Не ставьте `ReadOnlyHint`, если инструмент меняет данные или состояние интерфейса.

## Условия доступности

Поле `conditions` задаёт, когда инструмент виден агенту. Это те же условия `when` и `device`, что у компонентов и действий:

```ts
protected tools() {
  return [
    webMcpTool({
      name: "save_draft",
      description: "Сохраняет текущий черновик",
      conditions: [when.equals(this.context.ref("mode"), "edit")],
      execute: async () => {
        await this.saveDraft();
        return "Черновик сохранён.";
      },
    }),
  ];
}
```

Пока условие выполняется, клиент показывает инструмент агенту, иначе убирает. Несколько условий в массиве объединяются по «И»; для «ИЛИ» есть `when.any()` — см. [Условия](../2-concepts/conditions.md).

**`conditions` управляет только видимостью.** При вызове BFF условия повторно не проверяет. Если действие разрешено не всегда, проверьте состояние внутри `execute`: например, что заказ ещё можно отменить и у пользователя есть права.

## Результат и ошибки

`execute` возвращает строку — её агент получает как ответ. Пишите результат так, чтобы он был понятен без знания устройства приложения: не `"ok"`, а `"Заказ №123 создан. Статус: «Новый»."`.

Если `execute` выбрасывает ошибку, агент получает её текст. Превращайте внутренние ошибки в понятные сообщения и не отдавайте агенту stack trace или текст SQL-ошибок:

```ts
execute: async (input) => {
  try {
    const request = await this.requests.create(input.comment);
    return `Заявка №${request.number} создана. Статус: «Новая».`;
  } catch (error) {
    if (error instanceof SlotTakenError) {
      throw new Error("Выбранное время доставки занято. Выберите другое время.");
    }
    throw new Error("Не удалось создать заявку. Попробуйте ещё раз.");
  }
},
```

Если ошибка пришла от команды платформы и её текст понятен пользователю, его можно передать как есть.

Сам вызов инструмента интерфейс не меняет. Если нужно обновить экран, сделайте это в `execute` через контекст, `ref` или команды компонентов.

## Дождитесь, пока клиент выполнит действие

`execute` работает на BFF, а интерфейс — в браузере. Если вернуть результат сразу после отправки команды, агент может сообщить об успехе раньше, чем пользователь увидит изменения. **Если результат зависит от изменения интерфейса или команды устройства, дождитесь ответа клиента перед `return`.**

### Команды платформы

Методы платформы возвращают `Observable`; превратите его в Promise через `firstValueFrom`:

```ts
import {
  BrowserPlatform,
  currentClientPlatform,
} from "@matreshka/bff/platforms";
import { firstValueFrom } from "rxjs";

webMcpTool({
  name: "get_device_location",
  description: "Запрашивает геолокацию устройства и возвращает координаты",
  execute: async () => {
    const platform = currentClientPlatform();
    if (!(platform instanceof BrowserPlatform)) {
      throw new Error("Геолокация недоступна на этом устройстве.");
    }

    const { latitude, longitude } = await firstValueFrom(
      platform.getGeolocation(),
    );
    return `Координаты устройства: ${latitude}, ${longitude}.`;
  },
});
```

`getGeolocation()` есть не у базового `Platform`, а у конкретных платформ (браузер, мобильное приложение, Telegram Mini App), поэтому сначала проверьте тип платформы.

`execute` завершится, только когда браузер вернёт координаты. Если пользователь запретит доступ, ошибка выйдет из `execute` и агент её получит; `catch` нужен, только чтобы заменить текст.

Момент завершения у разных команд свой: например, `showDialog()` завершается, когда диалог появился на экране, а не когда пользователь его закрыл. Список команд — в [справочнике платформ](platforms.md).

### Изменения контекста

`context.set()` и `ref.set()` тоже возвращают `Observable`. В его событиях поле `delivered` перечисляет клиентов, которые уже получили обновление.

Дождаться доставки всем клиентам контекста — `lastValueFrom`:

```ts
await lastValueFrom(this.context.set({ title: input.title }));
```

Если контекст открыт у нескольких клиентов, а важен только тот, кто вызвал инструмент, отфильтруйте события:

```ts
import { currentClient } from "@matreshka/bff/core";
import { filter, firstValueFrom } from "rxjs";

const client = currentClient();

await firstValueFrom(
  this.context
    .set({ title: input.title })
    .pipe(filter(({ delivered }) => delivered.includes(client))),
);
```

Подробнее о доставке — в статье [Контекст](../2-concepts/context.md).

## Пример: агент заполняет и сохраняет заметку

```ts
import {
  Page,
  textarea,
  textInput,
  webMcpTool,
} from "@matreshka/bff/components";
import { createContext } from "@matreshka/bff/core";
import { lastValueFrom } from "rxjs";
import { z } from "zod";

type Note = { title: string; text: string };

export class NotePage extends Page {
  private readonly context = createContext({
    schema: z.object({ title: z.string(), text: z.string() }),
    data: async (): Promise<Note> => ({ title: "", text: "" }),
  });

  async boot() {
    await this.context.init();
  }

  protected title() {
    return "Заметка";
  }

  protected content() {
    return [
      textInput({ placeholder: "Заголовок" }, this.context.ref("title")),
      textarea({ placeholder: "Текст" }, this.context.ref("text")),
    ];
  }

  protected tools() {
    return [
      webMcpTool({
        name: "save_note",
        description: "Заполняет заголовок и текст заметки и сохраняет её",
        inputSchema: z.object({
          title: z.string().describe("Заголовок заметки."),
          text: z.string().describe("Полный текст заметки."),
        }),
        execute: async (input) => {
          await lastValueFrom(this.context.set(input));
          await this.saveNote(input);
          return `Заметка «${input.title}» сохранена.`;
        },
      }),
    ];
  }

  private async saveNote(note: Note) {
    // Запрос в базу данных или ваш API.
  }
}
```

Порядок такой: `context.set()` отправляет значения в поля, `lastValueFrom()` ждёт их доставки, `saveNote()` сохраняет заметку, и только потом `return` сообщает агенту об успехе. Если сохранение не удалось, выбросьте понятную ошибку вместо сообщения об успехе.

## Пример: агент заполняет форму, а сохраняет пользователь

Иногда агент должен только подготовить данные, а подтвердить действие — человек. Тогда инструмент не сохраняет заметку, а ждёт, пока поля обновятся в браузере вызвавшего пользователя, и подсказывает, что делать дальше:

```ts
webMcpTool({
  name: "fill_note",
  description: "Заполняет поля заметки, но не сохраняет её",
  inputSchema: z.object({
    title: z.string().describe("Заголовок заметки."),
    text: z.string().describe("Полный текст заметки."),
  }),
  execute: async (input) => {
    const client = currentClient();

    await firstValueFrom(
      this.context
        .set(input)
        .pipe(filter(({ delivered }) => delivered.includes(client))),
    );

    return "Поля заполнены. Проверьте заголовок и текст и нажмите «Сохранить».";
  },
});
```

Так стоит делать везде, где человек должен проверить данные или дать согласие: заявка, платёж, отправка формы.

## Пример: открыть диалог и заполнить его

Команды можно выполнять по цепочке. `RequestDialog` — класс диалога, у которого есть публичное поле `context` с ключом `comment`. Сначала дождитесь, пока диалог появится на экране, и только потом меняйте его контекст:

```ts
webMcpTool({
  name: "open_request_dialog",
  description: "Открывает диалог заявки и подставляет комментарий",
  inputSchema: z.object({
    comment: z.string().describe("Комментарий к заявке."),
  }),
  execute: async (input) => {
    const client = currentClient();
    const requestDialog = new RequestDialog();

    await firstValueFrom(currentClientPlatform().showDialog(requestDialog));

    await firstValueFrom(
      requestDialog.context
        .set({ comment: input.comment })
        .pipe(filter(({ delivered }) => delivered.includes(client))),
    );

    return "Диалог заявки открыт, комментарий заполнен. Проверьте данные и отправьте заявку.";
  },
});
```

## Дальше

- [Условия](../2-concepts/conditions.md) — `when` и `device` для доступности инструментов.
- [Контекст](../2-concepts/context.md) — изменение данных и доставка клиенту.
- [Платформы](platforms.md) — команды платформы клиента.
