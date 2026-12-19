# Component и ComponentInstance

Эта страница нужна, когда один и тот же BFF-компонент появляется на экране в нескольких местах, когда нужно открыть всплывающее окно или системный выбор даты точно у нужного элемента (`showPopover`, native picker), или когда вы разбираетесь, кому именно уходит команда компонента. Для начала работы хватит страниц [Компоненты](../2-concepts/components.md), [События и действия](../2-concepts/events-and-actions.md) и [Платформы](../3-api/platforms.md). Сюда стоит вернуться, когда вы переиспользуете один объект в нескольких местах интерфейса или отлаживаете доставку команд.

На BFF компонент существует как **один объект** `Component`. На клиенте этот объект может появиться **несколько раз**: в разных местах дерева, после перерисовки, в разных entry. Чтобы отличать эти появления друг от друга, есть `ComponentInstance` — инстанс компонента.

## Основные понятия

### Component на BFF

`Component` — серверный объект, который вы создаёте в коде страницы: `button`, `stack`, `forEach`, `map` и другие.

- Он создаётся в коде BFF один раз.
- У него есть **базовый** `id` (`crypto.randomUUID()`), общий для всех его инстансов.
- Он хранит свойства, обработчики и связи с контекстами.
- При каждом вызове `serialize()` он попадает в конфигурацию клиента отдельной записью со своим **id инстанса**.

С точки зрения сервера это одна логическая сущность. Если сохранить кнопку в переменную и вставить её в два места страницы, обработчики и состояние BFF-объекта будут общими, но клиент получит **две** конфигурации с разными id.

### ComponentInstance

`ComponentInstance` описывает **одно** появление серверного компонента в интерфейсе конкретного клиента.

```ts
class ComponentInstance<ComponentType = unknown> {
  readonly id: string; // id инстанса, назначается в createInstance
  readonly component: ComponentType; // BFF-объект
  readonly local: {
    close(config?: ActionConfig): LocalAction;
  };
  get client(): Client | undefined; // заполняется после единственной serialize
  get entry(): EntryComponent | undefined; // entry, которому принадлежит дерево, — после serialize
}
```

**Инстанс сериализуется один раз.** `instance.serialize()` можно вызвать ровно один раз, повторный вызов бросает ошибку. Обновить уже отправленную конфигурацию с тем же id инстанса нельзя. Можно только отправить команду с BFF на клиент или создать новый инстанс.

`client` и `entry` закрепляются за инстансом в момент этой сериализации.

### Id инстанса

Id инстанса назначается в **`createInstance()`** (или когда `Component.serialize()` создаёт инстанс неявно) и имеет вид **`{baseId}-{N}`**:

- `550e8400-e29b-41d4-a716-446655440000-0` — первый инстанс;
- `550e8400-e29b-41d4-a716-446655440000-1` — второй инстанс;
- и так далее.

Суффикс `-N` только растёт и считается на BFF-объекте. **Базовый id** — часть до суффикса. Конфигурация попадает на клиент при **единственной** `serialize()` этого инстанса.

Клиент регистрирует конфигурацию в `ComponentHub` по id инстанса и создаёт Angular-компонент с этим id. Все сообщения о действиях пользователя, которые клиент шлёт на BFF (`click`, `submit`, `show`, `hide` и другие), содержат в поле `target` id инстанса того DOM-узла, где произошло событие.

### Чем Component отличается от ComponentInstance

|                    | `Component`          | `ComponentInstance`                                    |
| ------------------ | -------------------- | ------------------------------------------------------ |
| Где живёт          | На BFF               | Передаётся в обработчики, id известен клиенту          |
| Сколько их         | Один объект          | По одному на каждую сериализацию и каждый DOM-узел     |
| Id                 | Базовый uuid         | `{baseId}-{N}`                                         |
| Зачем нужен        | Описывает интерфейс и логику | Привязывает событие или команду к **конкретному** месту на экране |

## Несколько инстансов одного компонента

Инстанс появляется при сериализации дерева. Если в `content` лежит `Component`, при обходе дерева для него создаётся новый инстанс, и этот инстанс сериализуется один раз.

Метод **`createInstance()`** нужен **только** тогда, когда на BFF нужна **явная ссылка** на конкретный будущий инстанс — заранее, до клика или независимо от него. Если нужно просто показать одинаковый элемент несколько раз, положите один `Component` в дерево несколько раз: инстансы создадутся сами при сериализации.

### Когда нужен createInstance()

```ts
const demoButton = button(
  {
    onClick: ({ instance }) => {
      if (instance === firstButton) {
        console.log("Нажата первая кнопка");
      }
      if (instance === secondButton) {
        console.log("Нажата вторая кнопка");
      }
    },
  },
  [text("Текст")],
);

const firstButton = demoButton.createInstance();
const secondButton = demoButton.createInstance();

stack({
  direction: StackDirection.Horizontal,
  content: [firstButton, secondButton], // ссылки уже есть, serialize выполнится один раз при сборке дерева
});
```

| Задача                                                 | Зачем `createInstance()`                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Понять в обработчике, **какой** инстанс нажали         | Сохранить ссылки `firstButton`, `secondButton` и сравнить `instance === firstButton`       |
| Передать якорь в Platform API **до** клика             | `showPopover(instance, …)`, `showDatePicker(instance, …)` требуют известный `instance.id`  |
| Отправить команду одному инстансу по известной ссылке  | `map.setCenter(…, [instance])`, `stack.scrollTo(ScrollToPosition.End, …, [instance])`      |
| Знать id инстанса до сериализации дерева               | Редкий случай: id нужен в коде раньше, чем выполнится `page.serialize()`                   |

| Задача                                     | `createInstance()` **не** нужен                                                     |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| Несколько одинаковых кнопок на странице    | Положите `demoButton` в `content` N раз — инстансы создадутся при сериализации      |
| Popover или picker у места клика           | `instance` приходит в `onClick` от того DOM-узла, по которому кликнули              |
| Различать инстансы только по `instance.id` | Хватит `instance.id` в обработчике, заранее сохранять ссылки не нужно               |

Пример из жизни — в разделе [Несколько инстансов на странице](#несколько-инстансов-на-странице).

### ComponentInstance в дереве

Тип **`ComponentTreeNode`** — это `StandaloneComponent` **или** `ComponentInstance`. Готовый инстанс кладите в `content`, **только если** ссылка на него действительно нужна в коде BFF:

```ts
const anchor = demoButton.createInstance(); // ссылка для обработчика или Platform API
stack({ content: [anchor] }); // при сборке дерева anchor.serialize() вызовется один раз

stack({ content: [demoButton] }); // инстанс создастся при сериализации, ссылка будет только в onClick
```

- **`demoButton`** — BFF-объект. Каждое его появление в дереве даёт новый инстанс, и каждый инстанс сериализуется один раз.
- **`anchor`** — уже созданный инстанс. Он сериализуется **один раз**, когда обход дерева дойдёт до него впервые. Сериализовать тот же объект `ComponentInstance` повторно нельзя.

Не кладите в дерево результат `createInstance()` «на всякий случай». Если ссылка на инстанс в коде не нужна, используйте `Component`.

### Один инстанс — одно место на экране

Один `ComponentInstance` занимает **одно** место в дереве и сериализуется **один** раз. Если нужно N копий без заранее известных ссылок, положите `Component` N раз. Если нужны N копий со ссылками в коде, вызовите `createInstance()` N раз.

```ts
const instance = demoButton.createInstance();

// ❌ Один инстанс в двух местах: второй обход снова вызовет serialize, и будет ошибка
stack({ content: [instance, instance] });

// ✅ Два инстанса, когда в обработчике нужны ссылки
const first = demoButton.createInstance();
const second = demoButton.createInstance();
stack({ content: [first, second] });

// ✅ Две копии без явных ссылок — createInstance не нужен
stack({ content: [demoButton, demoButton] });
```

| Проблема                          | Что произойдёт                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Повторный `instance.serialize()`  | Ошибка на BFF                                                                                                             |
| Один инстанс в двух местах дерева | На клиенте один id, DOM-узлы не различить                                                                                 |
| Popover или native picker         | Popover использует `source` / `anchor` в сообщении показа, picker — `component_id: instance.id`; затронуты могут быть все узлы с этим id |
| Команды с BFF на клиент           | Команда с `target: instance.id` дойдёт до всех узлов с этим id                                                            |

Итого: `createInstance()` даёт **явную ссылку** на инстанс, а не создаёт копию интерфейса. Три одинаковые кнопки, которые не нужно различать в обработчике, — это три появления одного `Component`.

### Фабрика или один Component с инстансами

Одинаковые кнопки на экране можно собрать тремя способами.

**Способ 1 — фабрика.** Каждый вызов создаёт **новый** BFF-`Component` со своим id, обработчиками и подписками.

```ts
const generateButtonWithIcon = () =>
  button({ onClick: () => console.log("Кнопка нажата") }, [
    icon({ size: 24 }, "https://…/people.svg"),
    text("Текст"),
  ]);

stack({
  direction: StackDirection.Horizontal,
  content: [
    generateButtonWithIcon(),
    generateButtonWithIcon(),
    generateButtonWithIcon(),
  ],
});
```

**Способ 2 — один Component несколько раз в дереве**, без `createInstance()`. Обработчик общий, `instance` приходит вместе с событием.

```ts
const iconButton = button(
  { onClick: ({ instance }) => console.log("клик", instance.id) },
  [icon({ size: 24 }, "https://…/people.svg"), text("Текст")],
);

stack({
  direction: StackDirection.Horizontal,
  content: [iconButton, iconButton, iconButton],
});
```

**Способ 3 — один Component и `createInstance()`.** Подходит, когда в обработчике нужно сравнение `instance === first` или ссылка нужна до клика.

```ts
const iconButton = button(
  {
    onClick: ({ instance }) => {
      if (instance === first) console.log("Первая");
      if (instance === second) console.log("Вторая");
      if (instance === third) console.log("Третья");
    },
  },
  [icon({ size: 24 }, "https://…/people.svg"), text("Текст")],
);

const first = iconButton.createInstance();
const second = iconButton.createInstance();
const third = iconButton.createInstance();

stack({
  direction: StackDirection.Horizontal,
  content: [first, second, third],
});
```

|                    | Фабрика                   | Один `Component` N раз в дереве            | Один `Component` и `createInstance()`        |
| ------------------ | ------------------------- | ------------------------------------------ | -------------------------------------------- |
| Код                | Проще всего читать        | Самый короткий для одинаковых копий        | Есть ссылки на инстансы и сравнение          |
| Память на BFF      | N полноценных `Component` | 1 `Component` и N инстансов при serialize  | 1 `Component` и N лёгких `ComponentInstance` |
| Обработчики        | N копий                   | Один набор                                 | Один набор                                   |
| `createInstance()` | Не нужен                  | **Не нужен**                               | Нужен для явных ссылок                       |

Фабрика подходит, когда элементы **различаются**. Для десятков одинаковых кнопок с общим обработчиком хватит второго способа. Третий нужен, только если ссылки должны быть известны заранее.

## Примеры

### Несколько инстансов на странице

Частый случай: одна кнопка «Действия» стоит в каждой строке списка. На BFF это **один** объект `button`, а в дереве он сериализуется дважды или больше, и клиент получает разные id инстансов. Явный `createInstance()` здесь не нужен: в обработчик приходит `instance` той кнопки, по которой кликнули.

```ts
const actionsButton = button(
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
  [text("⋯")],
);

stack({
  content: [
    stack({ content: [text("Карточка A"), actionsButton] }),
    stack({ content: [text("Карточка B"), actionsButton] }),
  ],
});
```

Допустим, базовый id кнопки — `abc-123`. После сериализации получится:

| Место на экране  | Id инстанса на клиенте |
| ---------------- | ---------------------- |
| «⋯» у карточки A | `abc-123-0`            |
| «⋯» у карточки B | `abc-123-1`            |

Пользователь нажимает «⋯» у **карточки B**. На BFF приходит сообщение с `target: "abc-123-1"`, и в обработчике `instance.id === "abc-123-1"`. Вызов `showPopover(instance, …)` отправляет клиенту `source: "abc-123-1"`, и всплывающее меню открывается **рядом со второй кнопкой**.

Если бы якорь передавался по базовому id (`actionsButton.id`, то есть `abc-123`), клиент мог бы взять первый найденный DOM-узел (`abc-123-0`), и меню открылось бы у карточки A, хотя нажали кнопку у B. Поэтому Platform API принимает именно `ComponentInstance`.

### ForEach: один объект в нескольких местах

Ещё один частый случай: **один** BFF-объект `forEach`, а список показан в **двух** колонках (или в двух entry, или у двух клиентов). Данные в контексте общие, а **инстанс ForEach и инстансы его дочерних компонентов** у каждого места свои.

#### Код на BFF

```ts
// Один объект списка, создаётся один раз
const taskList = forEach({
  ref: page.context.ref("tasks"),
  track: (task) => task.id,
  generator: ({ ref }) => {
    const task = ref.get();
    return button(
      {
        onClick: ({ instance }) => {
          console.log("клик", task.title, instance.id);
        },
      },
      [text(task.title)],
    );
  },
});

// Один и тот же forEach используется на странице дважды
page.content = () => [
  stack({ surface: true }, [
    text("Список слева"),
    taskList, // первое место
  ]),
  stack({ surface: true }, [
    text("Список справа"),
    taskList, // второе место, тот же BFF-объект
  ]),
];
```

Общие данные в контексте:

```ts
tasks: [
  { id: "a", title: "Купить молоко" },
  { id: "b", title: "Позвонить" },
];
```

#### Сериализация страницы

При `page.serialize()` каждое появление `taskList` в дереве вызывает `serialize()` и создаёт **свой инстанс ForEach**:

```text
BFF-объект taskList (базовый id: abc-111)
├── инстанс ForEach #0  → на клиент уходит abc-111-0  (левая колонка)
└── инстанс ForEach #1  → на клиент уходит abc-111-1  (правая колонка)
```

Для **каждого** инстанса ForEach на BFF хранится своё состояние (`instanceStates`): свой кэш результатов `generator` и свой набор инстансов дочерних компонентов.

|                       | Инстанс ForEach #0 (слева)   | Инстанс ForEach #1 (справа)  |
| --------------------- | ---------------------------- | ---------------------------- |
| Кэш generator         | свой `componentsCache`       | свой `componentsCache`       |
| Кнопка для задачи `a` | свой `button` → `btn-uuid-0` | свой `button` → `btn-uuid-2` |
| Кнопка для задачи `b` | свой `button` → `btn-uuid-1` | свой `button` → `btn-uuid-3` |

На клиенте получаются **два независимых списка**, и у кнопок в них **разные id**, хотя BFF-объект `taskList` один.

```mermaid
flowchart LR
  subgraph bff ["BFF: один taskList"]
    U0["инстанс #0\nabc-111-0"]
    U1["инстанс #1\nabc-111-1"]
  end

  subgraph state0 ["instanceStates #0"]
    B0["button a → btn-0"]
    B1["button b → btn-1"]
  end

  subgraph state1 ["instanceStates #1"]
    B2["button a → btn-2"]
    B3["button b → btn-3"]
  end

  U0 --> state0
  U1 --> state1

  subgraph client ["Клиент"]
    DOM0["ForEach слева"]
    DOM1["ForEach справа"]
  end

  U0 --> DOM0
  U1 --> DOM1
```

#### Обновление при изменении данных

Когда массив в `ref` меняется (элементы добавились, удалились или поменялись местами), BFF отправляет `ForEachSyncComponentsMessage` **отдельно каждому** инстансу ForEach, а не одно общее сообщение на все места:

```ts
// Упрощённо, из ForEach.syncComponents
for (const forEachInstance of this.instances) {
  syncForEachInstance(forEachInstance);
  // → ForEachSyncComponentsMessage(forEachInstance.id, { order, upserts })
}
```

- `abc-111-0` получает обновление с id своих дочерних кнопок;
- `abc-111-1` — со своими.

Элементы, которые уже были отправлены, повторно не сериализуются, и их id инстансов не меняются. Инстансы снимаются только у ключей, которых больше нет в массиве, и только в `instanceStates` того инстанса ForEach, который сейчас обновляется.

#### Одно место убрали со страницы

Если левую колонку убрали со страницы (при навигации или уничтожении entry), снимается **только** инстанс ForEach #0:

```text
destroyInstance$ → releaseInstanceState(инстанс #0)
  → снять инстансы дочерних кнопок
  → удалить componentsCache для #0
```

Инстанс ForEach #1 в правой колонке **продолжает работать** со своим кэшем, кнопками и обработчиками.

#### Клик по кнопке в списке

Клиент отправляет сообщение о действии с `target: btn-uuid-2` (правая колонка, задача `a`). BFF находит инстанс кнопки в реестре `button.instances` и передаёт его в обработчик `onClick({ instance })`. Это инстанс **той самой** кнопки **в том месте**, где кликнули.

Итого: один `forEach` на BFF — это одна логика списка и один `generator`. Каждое место на экране (а также каждый entry и клиент) получает свой инстанс ForEach со своим кэшем и своими дочерними инстансами. Если убрать одно место, остальные продолжат работать.

### Несколько клиентов: сессии не пересекаются

Один класс страницы и одни и те же BFF-объекты могут обслуживать **много подключённых клиентов**: разные вкладки, пользователей, устройства. У каждого клиента свой `Client`, своё соединение и своё дерево конфигураций на экране.

```mermaid
sequenceDiagram
  participant UserA as Пользователь A
  participant ClientA as Client A
  participant BFF as BFF
  participant ClientB as Client B
  participant UserB as Пользователь B

  UserA->>ClientA: клик по abc-123-0
  ClientA->>BFF: component-click target=abc-123-0
  BFF->>BFF: обработчик, instance.id = abc-123-0
  BFF->>ClientA: show-popover source=abc-123-0
  Note over ClientB,UserB: Client B сообщение не получает
```

Суффикс `-N` растёт на BFF-объекте `Component` при каждом `createInstance()`. Счётчик **общий для компонента**, а не отдельный для каждого клиента. Поэтому у пользователей A и B будут **разные** id инстансов (например, `abc-123-0` и `abc-123-1`), даже если на экране одна и та же кнопка. Сессии разделяются не за счёт id, а за счёт привязки `instance.client` и того, что сообщения уходят в `outcomingMessage$` нужного `Client`.

Сообщения с BFF на клиент всегда отправляются в **`outcomingMessage$` конкретного `Client`** — того, чьё сообщение сейчас обрабатывается (его возвращает `currentClient()`). Команда для пользователя A с `target` или id инстанса внутри данных (например, `source` у show-popover) **не попадёт** в сессию пользователя B.

```ts
onClick: ({ instance }) => {
  currentClientPlatform().showPopover(instance, menuPopover);
  // PopoverShowMessage уйдёт только клиенту currentClient()
};
```

Рассылка по **базовому id** (`abc-123` без суффикса) затрагивает все инстансы **одного** серверного `Component`, но **только на том клиенте**, которому отправлено сообщение, а не у всех пользователей сразу.

### Совместное управление

Реестр `component.instances` хранит инстансы с разными `instance.client`. На этом можно построить **одновременное управление**: несколько пользователей видят один элемент, а изменения расходятся через общее состояние на сервере и рассылку команд.

```ts
const sharedMap = map({
  apiKey: process.env.YANDEX_MAPS_KEY!,
  center: { latitude: 55.75, longitude: 37.62 },
  zoom: 12,
  onCenterChange: ({ payload, instance }) => {
    sharedMap.setCenter(
      payload,
      sharedMap.getInstances().filter((u) => u.client !== instance.client),
    );
  },
  onZoomChange: ({ payload, instance }) => {
    sharedMap.setZoom(
      payload,
      sharedMap.getInstances().filter((u) => u.client !== instance.client),
    );
  },
});

page({ content: [sharedMap] });
```

После подключения двух пользователей:

| Пользователь | Client    | Id инстанса на экране | `instance.client` |
| ------------ | --------- | --------------------- | ----------------- |
| A            | `clientA` | `map-uuid-0`          | `clientA`         |
| B            | `clientB` | `map-uuid-1`          | `clientB`         |

Когда пользователь A двигает карту, BFF получает событие от его инстанса и вызывает `setCenter` для инстансов **остальных** клиентов. `MapSetCenterMessage` уходит в `clientB.outcomingMessage$`, и карта обновляется у всех, кто на неё смотрит.

```mermaid
sequenceDiagram
  participant UserA as Пользователь A
  participant ClientA as Client A
  participant BFF as BFF sharedMap
  participant ClientB as Client B
  participant UserB as Пользователь B

  UserA->>ClientA: перетаскивает карту
  ClientA->>BFF: center-change target=map-uuid-0
  BFF->>BFF: setCenter для инстансов остальных клиентов
  BFF->>ClientB: MapSetCenterMessage
  ClientB->>UserB: карта обновилась
```

Можно обновлять карту и выборочно:

```ts
sharedMap.setCenter(
  { latitude: 59.93, longitude: 30.31 },
  sharedMap
    .getInstances()
    .filter((u) => u.client === clientA || u.client === clientC),
);
```

Разделение сессий (команда одному клиенту через `instance.client`) и совместное управление (рассылка всем или выбранным инстансам через `getInstances()`) — две стороны одной модели.

## instance в коде BFF

### В серверном обработчике

Любой `ServerActionHandler` получает `instance` в аргументах:

```ts
button(
  {
    onClick: ({ instance, payload }) => {
      console.log(instance.id); // "uuid-0" — какой именно инстанс нажали
      console.log(instance.component); // тот же BFF-объект button
    },
  },
  [text("Действие")],
);
```

`instance` есть и в `onClick`, и в `onSubmit`, `onScroll`, `onResize`, `onShow`, `onHide`, `onEnter`, `onLeave`, `onMouseEnter`, `onMouseLeave` и других серверных обработчиках событий.

### Platform API

Методы платформы, которым нужен якорь в DOM, принимают **`ComponentInstance`**, а не `Component`:

```ts
onClick: ({ instance }) => {
  currentClientPlatform().showPopover(
    instance,
    new Popover({ content: [text("Меню")] }),
  );
  currentClientPlatform().showDatePicker(instance, this.context.ref("date"));
};
```

Для popover в сообщении уходит `source: instance.id` (и, если задан, `anchor`), для native picker — `component_id: instance.id`. Так окно открывается у **нужного** элемента.

### На клиенте

Id инстанса лежит в поле `id` сериализованной конфигурации `ServerComponentConfig` и в поле `target` сообщений компонента. Коду BFF обычно не нужно знать о `ComponentHub` клиента — хватает `instance` из обработчика.

## Адресация в протоколе

### От клиента к BFF

Клиент **всегда** указывает в `target` id инстанса:

```json
{
  "type": "component-click",
  "target": "550e8400-e29b-41d4-a716-446655440000-2",
  "payload": {}
}
```

BFF находит серверный `Component` по **базовому id** (`componentBaseId(target) === component.id`) и ищет инстанс в реестре:

```ts
// Упрощённо, из Component.subscribeClientEvents
const instance = this.instances.find((x) => x.id === message.target);
if (instance && instance.client === client) {
  this.emitInteraction(message.eventType, message.payload, instance);
}
```

Инстанс попадает в `component.instances` при `createInstance()` (или при неявном создании в `Component.serialize()`), **сериализуется один раз** и остаётся в реестре, пока его не снимут: при отключении клиента или уничтожении entry. `instance.client` и `instance.entry` заполнены только после этой сериализации.

У entry-компонентов (`Page`, `Dialog`, `Popover`) серверные обработчики жизненного цикла вызываются по обычным событиям `enter` и `leave`. Окончательное освобождение инстанса после этого — внутренний этап BFF.

В обработчике:

```ts
onClick: ({ instance, payload }) => {
  // instance.id === target из сообщения
  // instance.component === BFF-объект
  // instance.client и instance.entry заполнены после единственной serialize этого инстанса
};
```

### От BFF к клиенту

Команда компоненту адресуется полем **`target`**, а подтверждение приходит по **`actionScope`** (`component-action-<uuid>`); подробнее — в [Командах компонентов](../architecture/component-actions.md). Лёгкие команды (`MapSetCenterMessage`, `DialogCloseMessage` и другие) наследуют `PingableComponentCommandMessage` и участвуют в расчёте задержки (RTT). Тяжёлые наследуют `ReliableComponentCommandMessage`. Сейчас такая команда одна — `ForEachSyncComponentsMessage`: в ней передаются строки списка, и её размер не должен искажать замер пинга. Клиент принимает оба вида в `componentCommandMessages$`.

**Одному инстансу** — в `target` указан **id инстанса** (`uuid-0`). Команду выполнит только DOM-узел с совпадающим `id()`.

**Всем инстансам одного Component** — в `target` указан **базовый id** (uuid **без** суффикса `-N`). Клиент выполнит команду у **всех** инстансов, порождённых этим BFF-объектом.

```ts
// Псевдокод клиента
componentIdMatchesInstance(message.target, this.id());
// true, если target === id инстанса
// или target === componentBaseId(this.id()) — команда всем инстансам одного Component
```

Публичные методы (`map.setCenter()`, `dialog.close()`, `stack.scrollTo()` и другие) возвращают горячий (hot) **`Observable<void>`** и через `dispatchComponentCommand` отправляют команду **каждому инстансу, у которого есть клиент**. Без аргумента `instances` команда уходит всем активным инстансам компонента, с массивом `ComponentInstance[]` — только перечисленным.

Чтобы закрыть `Dialog` или `Popover` локально, адресата можно выбрать через API инстанса:

```ts
onClick: ({ instance }) => {
  instance.local.close(); // только этот dialog или popover
  instance.component.local.close(); // все инстансы этого компонента
};
```

`instance.local.close()` сериализуется с явным `instance.id`. `component.local.close()` сериализуется с базовым id компонента, поэтому клиент применит действие ко всем подходящим инстансам.

Такой же двухуровневый API есть у локальных аналогов команд Map, Board, Stack, Camera и TextEditor:

```ts
onClick: ({ instance }) => {
  instance.component.local.setZoom(12); // все инстансы компонента
  instance.local.setZoom(8); // только этот инстанс
};
```

Локальные методы выполняются прямо на клиенте и не возвращают `Observable` с подтверждением. Серверные методы с теми же именами по-прежнему ходят на клиент и обратно и возвращают `Observable<void>`.

```ts
onClick: ({ instance }) => {
  map.setCenter({ latitude: 55.75, longitude: 37.62 }, [instance]).subscribe();
  map.zoomIn().subscribe(); // все инстансы с подключённым клиентом
};
```

| Команда                        | Обычный `target`            | Что делает                                     |
| ------------------------------ | --------------------------- | ---------------------------------------------- |
| `MapSetCenterMessage`          | базовый id или id инстанса  | сдвигает карту в одном месте или во всех       |
| `ForEachSyncComponentsMessage` | базовый id или id инстанса  | обновляет список дочерних конфигураций         |
| `PopoverCloseMessage`          | базовый id или id инстанса  | закрывает popover у одного якоря или у всех    |
| `DialogCloseMessage`           | id инстанса entry-диалога   | закрывает конкретный диалог                    |

## Практические правила

1. **Нужна привязка к месту на экране** (`showPopover`, native picker, команда одному инстансу) — берите `instance` из обработчика или заранее сохранённую ссылку.
2. **Ссылка на инстанс нужна до клика** — вызовите `createInstance()`. Кладите `ComponentInstance` в дерево, только если ссылка действительно используется в коде BFF.
3. **Один инстанс — одно место и одна сериализация.** Не повторяйте один `ComponentInstance` в дереве, повторный `serialize()` запрещён.
4. **Несколько одинаковых копий без ссылок** — положите один `Component` в `content` N раз, без `createInstance()`.
5. **Общая логика на BFF** — работайте с `instance.component` или храните ссылку на `Component`.
6. **Сравнение инстансов в обработчике** — `createInstance()` и `instance === savedRef`. Если сравнивать не нужно, хватит `instance.id` из события.
7. **`forEach` в нескольких местах** — один BFF-`forEach`, а у каждого места свой инстанс и свои `instanceStates`; см. [ForEach: один объект в нескольких местах](#foreach-один-объект-в-нескольких-местах).
8. **Команда всем копиям** — `target` равен базовому id компонента.
9. **Команда одной копии** — `target` равен `instance.id` из обработчика или сохранённого инстанса.
10. **`animate({ componentId })`** — базовый id (все инстансы) или id инстанса (один); см. [Рецепты](../3-api/recipes/cookbook.md).
11. **Не путайте** базовый `component.id` на BFF с `id` в сериализованной конфигурации: в конфигурации на клиенте всегда id инстанса.
12. **Не путайте обработчики жизненного цикла**: у обычных компонентов это `onShow` / `onHide`, у `Page`, `Dialog` и `Popover` — `onEnter` / `onLeave`.
13. **Несколько пользователей** — храните общее состояние в BFF-`Component` и рассылайте команды через базовый id или `getInstances()`.

## Дальше

- [Компоненты](../2-concepts/components.md) — общая модель компонентов и сериализации.
- [События и действия](../2-concepts/events-and-actions.md) — серверные обработчики и аргументы `{ instance, payload }`.
- [Платформы](../3-api/platforms.md) — `showPopover`, native picker и другие методы, которым нужен якорь `ComponentInstance`.
- [Протокол](../architecture/protocol.md) — как `target` используется в сообщениях и командах компонентов.
- [Доставка сообщений](../architecture/message-delivery.md) — как сообщения между BFF и клиентом доставляются надёжно.
