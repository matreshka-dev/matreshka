# Рецепты

Короткие решения типовых задач: одна задача — один фрагмент кода и пояснение. Рецепты рассчитаны на тех, кто уже знаком с [основными понятиями](../../2-concepts/README.md). Если вы видите matreshka впервые, начните с [обзора](../../README.md). Полные списки параметров компонентов — в [справочнике](../README.md).

В примерах `this.context` — контекст страницы, созданный через `createContext` и загруженный в `boot()`. Компоненты импортируются из `@matreshka/bff/components`, `createContext`, `when`, `local` и перечисления анимаций — из `@matreshka/bff/core`, `currentClientPlatform` — из `@matreshka/bff/platforms`.

## Страницы и навигация

### Простая страница

Задача: показать статический экран.

```ts
class WelcomePage extends Page {
  protected title() {
    return "Добро пожаловать";
  }

  protected content() {
    return [text("Добро пожаловать")];
  }
}
```

Такую страницу удобно использовать, чтобы проверить маршрут, соединение с клиентом и отправку страницы.

### Кнопка-ссылка

Задача: перевести пользователя на другой маршрут.

```ts
button({ link: { value: "/settings" } }, [text("Настройки")]);
```

Это самый короткий способ навигации: обработчик `onClick` не нужен.

### Ссылка с параметром из контекста

Задача: собрать адрес ссылки из данных контекста и оставить элемент обычной ссылкой.

```ts
button(
  { link: { value: `/users/${this.context.ref("userId").toString()}` } },
  [text("Открыть профиль")],
);
```

`ref(...).toString()` подставляет в адрес плейсхолдер, который клиент заменит значением из контекста. Элемент остаётся ссылкой, поэтому в браузере её можно открыть в новой вкладке.

### Переход по решению сервера

Задача: решить на сервере, куда направить пользователя.

```ts
button(
  {
    onClick: () => {
      const path = this.context.get("isAuthorized") ? "/dashboard" : "/login";
      void firstValueFrom(currentClientPlatform().navigate(path));
    },
  },
  [text("Продолжить")],
);
```

Подходит, когда адрес зависит от серверной логики. Но ссылки в разметке у такого элемента нет, и пользователь не сможет открыть переход в новой вкладке. Если адрес можно собрать заранее, используйте `link`.

### Маршрут с параметром

Задача: открыть страницу пользователя по `id` из адреса.

```ts
app.router.addPage("/users/{id}", async (_client, params) => {
  return new UserPage(params.id);
});

class UserPage extends Page {
  constructor(private readonly userId: string) {
    super();
  }

  protected title() {
    return "Пользователь";
  }

  protected content() {
    return [text(`Пользователь: ${this.userId}`)];
  }
}
```

Параметр из шаблона `{id}` приходит в обработчик маршрута, а оттуда — в конструктор страницы.

### Закрыть маршрут без доступа

Задача: не пускать на страницу без нужной роли.

```ts
async function getRoleFromJwt(jwt?: string) {
  if (!jwt) {
    return undefined;
  }
  const session = await authService.findSessionByJwt(jwt);
  return session?.role;
}

app.router.addPage("/admin", async (client) => {
  const role = await getRoleFromJwt(client.storage.get("jwt"));
  return role === "admin" ? new AdminPage() : undefined;
});
```

Если обработчик маршрута возвращает `undefined`, страница не открывается. Подробнее — в статье [Маршруты](../../2-concepts/routing.md).

## Поля ввода и формы

### Поле ввода, связанное с контекстом

Задача: хранить введённое значение в контексте.

```ts
const profile = createContext({
  schema: z.object({ name: z.string() }),
  data: async (): Promise<{ name: string }> => ({ name: "" }),
});

textInput(profile.ref("name"));
```

Клиент отправляет введённое значение на BFF, и сервер записывает его, потому что `name` описан в `schema`. Без схемы изменение с клиента отклоняется. Подробнее — [Валидация изменений контекста](../context-validation.md).

### Показать введённое значение

Задача: выводить текст по мере ввода.

```ts
[textInput(this.context.ref("name")), text(this.context.ref("name"))];
```

Оба компонента ссылаются на одно поле, поэтому текст обновляется сразу при вводе.

### Форма с отправкой

Задача: обработать и нажатие Enter, и кнопку «Отправить».

```ts
const submitForm = () => {
  const name = this.context.get("name");
  this.context.set({ result: `Привет, ${name}` });
};

form({ onSubmit: [submitForm] }, [
  textInput(this.context.ref("name")),
  button({ onClick: [submitForm] }, [text("Отправить")]),
]);

text(this.context.ref("result"));
```

Пользователь не всегда отправляет форму кнопкой: он может нажать Enter в поле или кнопку отправки на экранной клавиатуре телефона. Компонент `form` ловит все эти случаи в `onSubmit`. Держите логику в одном обработчике и подключайте его к `onSubmit`, а при необходимости — ещё и к `onClick` кнопки.

К `onSubmit` можно привязать и анимацию:

```ts
const submitButton = button([text("Отправить")]);

form(
  {
    onSubmit: local.animate({
      componentId: submitButton.id,
      duration: 160,
      effects: {
        [ComponentAnimationEffect.Opacity]: { 0: 0.5, 100: 1 },
      },
    }),
  },
  [textInput(this.context.ref("name")), submitButton],
);
```

### Кнопка с состоянием загрузки

Задача: поменять текст кнопки после нажатия.

```ts
button(
  {
    onClick: () => this.context.set({ loading: true }),
    rules: [
      {
        conditions: [when.equals(this.context.ref("loading"), true)],
        overrides: { content: [text("Загрузка")] },
      },
    ],
  },
  [text("Отправить")],
);
```

Правило в `rules` подменяет содержимое кнопки, пока `loading` равен `true`. Подходит для отправки форм, загрузки файлов и других долгих операций.

### Блокировка формы без лишних сообщений

Задача: сразу заблокировать повторную отправку на клиенте и снять блокировку с сервера.

```ts
const loadingRef = this.context.ref("loading");

const submitForm = [
  loadingRef.local.set(true, { sync: false }),
  new ServerAction(
    async () => {
      try {
        await submit();
      } finally {
        loadingRef.set(false);
      }
    },
    { conditions: [when.equals(loadingRef, false)] },
  ),
];
```

`{ sync: false }` меняет значение только на клиенте, поэтому `loading` не нужен в схеме. Сервер снимает блокировку сам. Подробнее — [sync в локальных действиях контекста](../context-local-sync.md).

## Условия

### Показать блок, только когда значение заполнено

Задача: показывать сообщение после заполнения поля и подсказку до этого.

```ts
text({ conditions: [when.defined(this.context.ref("name"))] }, "Поле заполнено");
text({ conditions: [when.notDefined(this.context.ref("name"))] }, "Введите имя");
```

Клиент сам проверяет условие и показывает или скрывает компонент. Все условия — в статье [Условия](../../2-concepts/conditions.md).

## Списки

### Список из контекста

Задача: вывести массив из контекста.

```ts
const list = createContext({
  data: async (): Promise<{ items: { id: string; title: string }[] }> => ({
    items: [
      { id: "1", title: "Первый" },
      { id: "2", title: "Второй" },
    ],
  }),
});

forEach({
  ref: list.ref("items"),
  track: (item) => item.id,
  generator: ({ ref }) => text(ref.ref("title")),
});
```

`track` возвращает ключ элемента: по нему клиент понимает, какие элементы добавились, удалились или переместились.

### Пустой список

Задача: показать текст, если в списке ничего нет.

```ts
text({ conditions: [when.isEmpty(this.context.ref("items"))] }, "Список пуст");
```

Обычно этот текст ставят перед `forEach`.

### Добавить элемент

Задача: дополнить массив на сервере.

```ts
button(
  {
    onClick: () => {
      this.context.set({
        items: [
          ...this.context.get("items"),
          { id: crypto.randomUUID(), title: "Новый элемент" },
        ],
      });
    },
  },
  [text("Добавить")],
);
```

Сервер записывает новый массив, а клиент дорисовывает только новый элемент.

### Подгрузка при прокрутке

Задача: загрузить следующую порцию, когда пользователь почти долистал до конца или когда содержимое короче экрана и прокрутки ещё нет.

```ts
import { needsMore } from "@matreshka/bff/components";

const NEAR_END_PX = 120;

// Внешний column — область прокрутки: onScroll приходит при прокрутке.
protected onScroll() {
  return ({ payload }) => {
    this.scroll = payload;
    this.loadMoreIfNeeded();
  };
}

// Внутренний column с forEach, высота по содержимому
// (flex-shrink: 0, overflow: visible): onResize сообщает высоту списка.
onResize: ({ payload }) => {
  this.contentSize = payload.contentSize;
  this.loadMoreIfNeeded();
};

private loadMoreIfNeeded() {
  if (!this.scroll || this.contentSize === undefined) {
    return;
  }
  if (!this.hasMore || this.loadingMore) {
    return;
  }
  if (needsMore({ ...this.scroll, contentSize: this.contentSize }, NEAR_END_PX)) {
    this.appendNextBatch();
  }
}
```

`onScroll` приходит только при прокрутке. `onResize` приходит, когда меняется размер самого компонента. Когда список внутри области прокрутки растёт, размер области не меняется, поэтому высоту содержимого берут из `onResize` внутреннего `column`. `needsMore` объединяет последнее положение прокрутки и высоту списка и отвечает, пора ли грузить ещё.

## Контекст

### Как и когда загружать данные контекста

Задача: выбрать момент, когда контекст загружает начальные данные.

**Заранее** — `preload: true`. Данные загружаются сразу после подключения клиента. Подходит, когда интерфейс почти сразу опирается на эти данные:

```ts
const notifications = createContext({
  preload: true,
  data: async () => ({ notifications: [] }),
});
```

**По первому запросу** — без `preload`. Данные загружаются, когда клиент впервые запрашивает контекст. Хороший вариант по умолчанию, если контекст может и не понадобиться на текущем экране.

**Вручную** — `init()` в `boot()` страницы. Момент загрузки определяет сервер:

```ts
async boot() {
  await this.context.init();
}
```

### Запись в контекст прямо на клиенте

Задача: обновить значение сразу, без запроса к серверу.

```ts
button({ onClick: this.context.local.set({ dirty: true }) }, [text("Пометить")]);
button({ onClick: this.context.local.toggle("enabled") }, [text("Переключить")]);
button({ onClick: this.context.local.inc("quantity") }, [text("Добавить")]);
button({ onClick: this.context.local.dec("quantity") }, [text("Убрать")]);
button(
  { onClick: this.context.local.set({ dirty: true, step: 2 }) },
  [text("Сохранить черновик")],
);
```

`toggle` инвертирует boolean, `inc` и `dec` меняют число на шаг (по умолчанию `1`), `set` записывает одно или несколько полей. Клиент сразу перерисовывает интерфейс и отправляет изменение на BFF, поэтому эти ключи должны быть в `schema`. Если серверу значение не нужно, добавьте `{ sync: false }` — см. [sync в локальных действиях контекста](../context-local-sync.md).

## События и анимации

### Наведение курсора

Задача: отреагировать на наведение — поменять флаг в контексте или запустить анимацию.

```ts
stack(
  {
    onMouseEnter: this.context.local.set({ hovered: true }, { sync: false }),
    onMouseLeave: this.context.local.set({ hovered: false }, { sync: false }),
  },
  [text("Наведите курсор")],
);
```

`onMouseEnter` и `onMouseLeave` есть у любого компонента, данных у этих событий нет. `hovered` нужен только клиенту, поэтому стоит `{ sync: false }` и ключа нет в схеме.

Обработчик на сервере получает `instance` — как в `onClick`:

```ts
stack(
  { onMouseEnter: ({ instance }) => console.log("hover", instance.id) },
  [text("Карточка")],
);
```

На одно событие можно повесить массив действий: локальные действия и серверный обработчик вместе.

### Анимация по клику

Задача: коротко анимировать компонент, по которому кликнули.

```ts
button(
  {
    onClick: local.animate({
      duration: 180,
      effects: {
        [ComponentAnimationEffect.TranslateY]: {
          0: { value: 0, unit: DimensionalUnit.Px },
          50: { value: -4, unit: DimensionalUnit.Px },
          100: { value: 0, unit: DimensionalUnit.Px },
        },
      },
    }),
  },
  [text("Подпрыгнуть")],
);
```

Без `componentId` анимация применяется к компоненту, на котором произошло событие.

### Анимация другого компонента

Задача: кликнуть по кнопке, а анимировать другой элемент.

```ts
const banner = text("Сохранено");

[
  banner,
  button(
    {
      onClick: local.animate({
        componentId: banner.id,
        duration: 300,
        effects: {
          [ComponentAnimationEffect.Opacity]: { 0: 0.4, 100: 1 },
        },
      }),
    },
    [text("Подсветить баннер")],
  ),
];
```

### Плавное появление

Задача: плавно показать блок, когда он появляется на экране.

```ts
stack(
  {
    onShow: local.animate({
      duration: 250,
      effects: {
        [ComponentAnimationEffect.Opacity]: { 0: 0, 100: 1 },
      },
    }),
  },
  [text("Плавное появление")],
);
```

Подходит для карточек, баннеров и всплывающих блоков.

### Пульсация

Задача: мягко менять прозрачность индикатора, пока он виден.

```ts
stack(
  {
    onShow: local.animate({
      duration: 900,
      iterations: AnimationIterations.Infinite,
      direction: AnimationDirection.Alternate,
      timingFunction: TimingFunction.EaseInOut,
      effects: {
        [ComponentAnimationEffect.Opacity]: { 0: 0.4, 100: 1 },
      },
    }),
  },
  [text("Загрузка…")],
);
```

Бесконечная анимация не мешает скрытию: клиент останавливает её, когда компонент скрывается. Не ставьте `AnimationIterations.Infinite` в `onHide` и `onLeave`.

### Вращение

Задача: сделать бесконечный индикатор загрузки.

```ts
image(
  {
    onShow: local.animate({
      duration: 1000,
      iterations: AnimationIterations.Infinite,
      timingFunction: TimingFunction.Linear,
      effects: {
        [ComponentAnimationEffect.Rotate]: { 0: 0, 100: 360 },
      },
    }),
  },
  spinnerSrc,
);
```

`ComponentAnimationEffect.Rotate` задаёт угол в градусах.

## Диалоги, поповеры и оверлеи

### Меню у кнопки

Задача: открыть небольшое меню действий рядом с кнопкой.

```ts
button(
  {
    onClick: ({ instance }) => {
      currentClientPlatform().showPopover(
        instance,
        new Popover({
          content: [button([text("Редактировать")]), button([text("Удалить")])],
        }),
      );
    },
  },
  [text("Действия")],
);
```

`instance` из `onClick` — элемент, от которого открыт поповер; рядом с ним поповер и появится. Чтобы показать поповер у другого элемента (шапки, контейнера), передайте `{ anchor, source }` — см. [Платформы](../platforms.md).

### Диалог подтверждения

Задача: показать окно поверх страницы.

```ts
button(
  {
    onClick: () => {
      currentClientPlatform().showDialog(
        new Dialog({ content: [text("Вы уверены?")] }),
      );
    },
  },
  [text("Удалить")],
);
```

Поповер привязан к элементу и подходит для небольших меню рядом с ним. Диалог ни к чему не привязан и подходит для подтверждений и самостоятельных сценариев ввода.

### Анимация подложки диалога

Задача: по-разному анимировать окно диалога и затемнённую подложку под ним.

```ts
dialog(
  {
    onEnter: local.animate({
      duration: 200,
      effects: { [ComponentAnimationEffect.Opacity]: { 0: 0, 100: 1 } },
    }),
    onLeave: local.animate({
      duration: 200,
      effects: { [ComponentAnimationEffect.Opacity]: { 100: 0 } },
    }),
    backdrop: {
      onEnter: local.animate({
        duration: 200,
        effects: {
          [ComponentAnimationEffect.Opacity]: { 0: 0, 100: 1 },
          [ComponentAnimationEffect.BackdropBlur]: { 0: 0, 100: 16 },
        },
      }),
      onLeave: local.animate({
        duration: 200,
        effects: {
          [ComponentAnimationEffect.Opacity]: { 100: 0 },
          [ComponentAnimationEffect.BackdropBlur]: { 100: 0 },
        },
      }),
    },
  },
  [text("Содержимое")],
);
```

Подложка настраивается полем `backdrop`, а не общей анимацией. У немодального диалога (`modal: false`) подложки нет.

`BackdropBlur` размывает то, что под элементом, а `Blur` — сам элемент. В оверлее задавайте `BackdropBlur` на самом `overlay` (`onShow`, `onHide`), а не на вложенном компоненте — иначе размоется только содержимое оверлея; подробнее в статье [Оверлеи](../../2-concepts/overlays.md). Для полупрозрачной шапки или поля ввода на том же оверлее нужны `surface: true` и цвет фона, а плавное затухание размытия к краю задаётся маской на цветовом токене — см. [Настройки клиента](../client-settings.md).

### Плавающая кнопка поверх страницы

Задача: закрепить компонент поверх страницы.

```ts
async boot() {
  currentClientPlatform().setOverlays([
    overlay({
      anchors: [OverlayAnchor.Bottom, OverlayAnchor.Center],
      component: button([text("Создать")]),
    }),
  ]);
}
```

`anchors` задают, к какому краю экрана прижат оверлей.

## Команды устройства

### Копирование в буфер обмена

Задача: выполнить действие на клиенте без серверного обработчика.

```ts
button({ onClick: local.writeTextToClipboard("Скопировано") }, [text("Копировать")]);
```

### Тёмная тема

Задача: дать пользователю включить тёмную тему.

```ts
button(
  { onClick: () => currentClientPlatform().setColorSchemeDark() },
  [text("Тёмная тема")],
);
```

### Скрытие чувствительных данных

Задача: быстро скрыть чувствительное содержимое на экране.

```ts
button(
  { onClick: () => currentClientPlatform().enablePrivacyMode() },
  [text("Скрыть данные")],
);
```

Команда на BFF одна, а результат зависит от платформы. В браузере содержимое может размываться, когда окно теряет фокус. В мобильном приложении может включаться системная защита от предпросмотра, скриншотов и записи экрана, если платформа это поддерживает. Считайте эту команду просьбой «скрыть чувствительное содержимое», а не одинаковым эффектом везде.

### Список камер и микрофонов

Задача: получить доступные медиаустройства.

```ts
button(
  {
    onClick: async () => {
      const devices = await firstValueFrom(
        currentClientPlatform().enumerateDevices(),
      );
      console.log(devices);
    },
  },
  [text("Устройства")],
);
```

Например, так получают список камер, показывают его пользователю и переключаются между ними. Запись голоса и экрана, выбор микрофона — в статье [Захват и запись медиа](media-capture-and-recording.md).

## Дальше

- [Захват и запись медиа](media-capture-and-recording.md) — голос, камера, экран, выбор устройства.
- [Инстанс компонента](../../advanced/component-instance.md) — `instance` и команды конкретному компоненту.
- [Эксплуатация](../../architecture/operations.md) — переподключение, память и другие особенности работы сервера.
