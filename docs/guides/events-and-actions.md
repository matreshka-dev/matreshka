# События и действия на события

Этот раздел описывает, как BFF реагирует на события компонентов и страниц, и чем серверные обработчики отличаются от клиентских действий.

## Общая идея

С точки зрения BFF важно различать три вещи:

- событие, которое клиент отправляет в BFF;
- серверный обработчик события;
- `LocalAction`, который исполняется на клиенте.

События появляются после пользовательских действий или lifecycle-сигналов клиента: `onClick`, `onSubmit`, `onScroll`, `onResize`, `onShow`, `onHide`, `onEnter`, `onLeave`, `onMouseEnter`, `onMouseLeave` и специализированных событий конкретных компонентов.

## Серверный обработчик события

Серверный обработчик выполняется на BFF. Используйте его, когда нужно принять
бизнес-решение, вызвать backend-сервис или выполнить другую серверную логику.

Обработчик получает **`instance`** — конкретный инстанс компонента на клиенте, инициировавший событие (подробнее в advanced-разделе `component-instance.md`):

```ts
button(
  {
    onClick: async ({ instance }) => {
      await this.draftService.save(this.context.get("draft"));
      // instance.id — id DOM-инстанса; instance.component — BFF-объект
    },
  },
  [text("Сохранить")],
);
```

### Async и ошибки

`ServerAction` перехватывает reject **только у promise, который вернул обработчик**. Синхронный `throw` и `await` внутри `async`-функции тоже попадают в `client.error$`, а не в `unhandledRejection`.

Не оборачивайте async-вызов во внутренний `void` — снаружи обработчик тогда возвращает `undefined`, и BFF не видит promise:

```ts
// Плохо: ошибка снова уйдёт в unhandledRejection
onClick: () => {
  void this.save();
};

// Хорошо: Matreshka перехватит reject возвращённого promise
onClick: () => this.save();
```

## Обработчик с payload

Некоторые события передают payload. Например, scroll-событие страницы сообщает размеры и текущий offset.

```ts
class FeedPage extends Page {
  protected onScroll() {
    return ({ payload }) => {
      const nearEnd =
        payload.contentSize - payload.offset - payload.viewportSize < 150;

      if (nearEnd) {
        this.feedContext.set({ loadingMore: true });
      }
    };
  }

  protected title() {
    return "Лента";
  }

  protected content() {
    return [text("Скролльте вниз")];
  }
}
```

## События без payload

`onShow`, `onHide`, `onEnter`, `onLeave`, `onMouseEnter` и `onMouseLeave` не передают payload. Клиент отправляет interaction с `target` — id инстанса компонента.

- `onShow` — после первого рендера компонента на клиенте;
- `onHide` — при уничтожении компонента (перед удалением из DOM);
- `onEnter` — после первого рендера entry-компонента (`Page`, `Dialog`, `Popover`);
- `onLeave` — в момент начала ухода entry-компонента; клиент сразу запускает local actions, а BFF сразу выполняет server handlers;
- `onMouseEnter` / `onMouseLeave` — при наведении и уходе курсора с host-элемента компонента.

## Regular и entry lifecycle

### Regular-компоненты

`Regular` — это обычные компоненты внутри дерева страницы, диалога или popover: `stack`, `text`, `button`, `image`, `forEach` и т.д.

- у них есть `conditions`, поэтому они могут появляться и исчезать в уже живом UI;
- их lifecycle-события: `onShow` и `onHide`;
- `onShow` означает, что конкретный узел появился на клиенте;
- `onHide` означает, что конкретный узел скрывается или снимается из DOM.

### Entry-компоненты

`Entry` — это `Page`, `Dialog`, `Popover`. Они живут как самостоятельные точки входа в интерфейс.

- у них **нет** `conditions`;
- вместо `onShow` / `onHide` у них используются `onEnter` / `onLeave`;
- `onEnter` означает, что entry уже смонтирован и впервые показан клиенту;
- `onLeave` означает, что entry **начал уходить**, но ещё не уничтожен окончательно.

Пример с `LocalAction`:

```ts
stack(
  {
    onMouseEnter: this.context.local.set({ hovered: true }, { sync: false }),
    onMouseLeave: this.context.local.set({ hovered: false }, { sync: false }),
  },
  [text("Hover")],
);
```

Подробнее — в [cookbook.md](../recipes/cookbook.md) (раздел «Реакция на наведение курсора»).

## `LocalAction`

Если действие должно выполняться именно на клиенте, используйте заранее заданные локальные действия. Такой action передаётся в обработчик события и исполняется client runtime без переноса этой логики в BFF.

На одно событие можно передать несколько действий: для этого укажите массив обработчиков или `LocalAction`.

```ts
import {
  local,
  ComponentAnimationEffect,
  DimensionalUnit,
} from "@matreshka/bff/core";

const bounceAnimation = local.animate({
  duration: 180,
  effects: {
    [ComponentAnimationEffect.TranslateY]: {
      0: { value: 0, unit: DimensionalUnit.Px },
      50: { value: -4, unit: DimensionalUnit.Px },
      100: { value: 0, unit: DimensionalUnit.Px },
    },
  },
});

button(
  {
    onClick: [bounceAnimation, () => this.analytics.trackButtonClick()],
  },
  [text("Нажать")],
);
```

## Изменение Context как `LocalAction`

Для записи в `Context` без `server-interaction` есть локальные действия. Клиент сразу обновляет своё зеркало контекста и по умолчанию синхронизирует изменение на BFF. Если серверу значение не нужно — `{ sync: false }` (только зеркало; путь вне `schema`).

```ts
button(
  {
    onClick: this.context.local.set({ dirty: true }),
  },
  [text("Пометить черновик")],
);

button(
  {
    onClick: this.context.local.toggle("enabled"),
  },
  [text("Переключить")],
);

button(
  {
    onClick: this.context.local.inc("quantity"),
  },
  [text("Добавить")],
);

button(
  {
    onClick: this.context.local.dec("quantity"),
  },
  [text("Убрать")],
);

button(
  {
    onClick: this.context.local.set({ dirty: true, step: 2 }),
  },
  [text("Сохранить черновик")],
);

// Клиентский lock: серверу true не нужен; сброс — loadingRef.set(false) на BFF
loadingRef.local.set(true, { sync: false });

// Если ref уже есть (helper, forEach):
enabledRef.local.toggle();
quantityRef.local.dec();
```

**`context.set` / `ref.set`** — запись на BFF в handler; **`context.local.set` / `ref.local.set`** — LocalAction на клиенте. Patch как у `Context.set`: несколько dotted-путей одним объектом. Значением поля patch может быть либо обычное значение нужного типа, либо `ContextRef` с совместимым типом:

```ts
const sourceEnabled = this.context.ref("sourceEnabled");

button({
  onClick: this.context.local.set({ enabled: sourceEnabled }),
});
```

Ссылка разрешается на клиенте в момент выполнения действия, поэтому используется её актуальное значение. **`toggle`** — только **`context.local.toggle(path)`** для boolean-полей. **`inc` / `dec`** — **`context.local.inc|dec(path, step?)`** и **`ref.local.inc|dec(step?)`** для числовых полей: клиент прибавляет или вычитает `step` (по умолчанию `1`), причём `step` также может быть числовым `ContextRef`.

Без флага каждый такой путь, как и `ref` input, обязан быть в `schema` контекста: запись синхронизируется на BFF через `context-values`, и BFF применяет только ключи из схемы. `{ sync: false }` — когда серверу неважно текущее клиентское значение (hover, клиентский `loading` lock формы): пишет только зеркало, `context-values` не шлётся, путь в схему не входит — TypeScript иначе не даст вызвать действие. Сервер по-прежнему может обновить тот же ключ через `ref.set` / `context.set`. Ключи, которые пишет только сервер, в схему не входят. Подробнее — [sync в local-действиях Context](context-local-sync.md) и [Context](context.md).

## Анимация как `LocalAction`

Анимации тоже можно запускать как клиентское действие на событие. В примере
выше `bounceAnimation` выполняется на клиенте, а отправка аналитики — на BFF.

Можно задать число проходов (`iterations`) и направление (`direction`). Для
бесконечного цикла используйте `AnimationIterations.Infinite` — клиент не ждёт
`finished` и отменяет такую анимацию при hide/leave. Не ставьте `Infinite` на
`onHide` / `onLeave`: leave-анимация должна быть конечной.
Эффекты: `Opacity`, `Blur`, `BackdropBlur`, `TranslateX`, `TranslateY`,
`Rotate` (градусы → CSS `rotate(...deg)`).

```ts
import {
  local,
  AnimationDirection,
  AnimationIterations,
  ComponentAnimationEffect,
  TimingFunction,
} from "@matreshka/bff/core";

local.animate({
  duration: 900,
  iterations: AnimationIterations.Infinite,
  direction: AnimationDirection.Alternate,
  timingFunction: TimingFunction.EaseInOut,
  effects: {
    [ComponentAnimationEffect.Opacity]: {
      0: 0.4,
      100: 1,
    },
  },
});
```

## `conditions` у действий

У действий тоже могут быть `conditions`. Это полезно, когда событие должно оставаться тем же, но конкретное действие нужно выполнять только в определенном состоянии контекста или на определенном типе устройства.

`conditions` у действия отвечают не за видимость компонента, а за запуск конкретного action. Компонент может быть видимым, событие может произойти, но действие будет пропущено, если его условия не выполнены.

Пример с клиентским действием:

```ts
import { local } from "@matreshka/bff/core/local";
import { when } from "@matreshka/bff/core/conditions";

button(
  {
    onClick: local.writeTextToClipboard("Скопировано", {
      conditions: [when.equals(this.context.ref("canCopy"), true)],
    }),
  },
  [text("Копировать")],
);
```

Пример с анимацией:

```ts
local.animate({
  duration: 180,
  effects: {
    [ComponentAnimationEffect.Opacity]: {
      0: 0,
      100: 1,
    },
  },
  conditions: [when.equals(this.context.ref("highlight"), true)],
});
```

Пример с серверным обработчиком:

```ts
new ServerAction(
  () => {
    this.context.set({ submitted: true });
  },
  {
    conditions: [when.equals(this.context.ref("enabled"), true)],
  },
);
```

Логика проверки одинаковая для всех действий:

- если `conditions` не заданы или список пустой, действие считается доступным;
- все условия должны выполниться одновременно, то есть между ними логическое `AND`;
- если хотя бы одно условие не выполнено, конкретное действие не запускается.

Где выполняется проверка:

- `LocalAction` и `ServerAction` проверяются **только на клиенте** перед запуском действия или отправкой interaction в BFF. Это экономит лишние round-trip и синхронизирует UI с локальным зеркалом Context.
- BFF **не** повторяет `conditions` перед вызовом handler. Условия у действия — не стратегия безопасности и не гарантия бизнес-правил: контекст на момент handler может быть неактуален, а при нестрогой валидации — изменён клиентом. Критичные проверки (права, лимиты, идемпотентность) делайте в серверном обработчике или backend-сервисе, опираясь на актуальные данные, а не доверяйте контексту.

Диспетчеризация server-handlers:

- Порядок элементов в `interactions[event][]` на клиенте и в BFF совпадает (как в сериализованном конфиге).
- Клиент снимает `conditions` **до** выполнения actions в том же массиве и собирает индексы элементов с `class: "server-interaction"`, прошедших фильтр.
- Если таких индексов нет, сообщение на BFF не отправляется. Иначе в interaction-сообщении уходит поле `handlers` — BFF выполняет только `ServerAction` с этими индексами, без повторной проверки conditions.
- Индексы относятся ко всему массиву `interactions[event][]` (включая `LocalAction` между server-handlers). Несколько `ServerAction` с взаимоисключающими `conditions` на одно событие поддерживаются: в снимок попадёт только прошедший фильтр handler.

Важно: при одном событии клиент **сначала** отбирает все действия, у которых выполнены `conditions`, и только потом выполняет этот список. Порядок условных действий в массиве не влияет на то, какие из них попадут в выборку: взаимоисключающие условия смотрят на одно и то же исходное состояние Context, а не на промежуточные результаты соседних `LocalAction`.

Важно отличать эти условия от `conditions` компонента: component `conditions` решают, рендерить ли компонент, а action `conditions` решают, выполнять ли конкретное действие после события.

Список всех доступных классов условий — в [`conditions.md`](conditions.md). Для агентов: скилл `server-action-validate-in-handler` в [agents--skill](https://github.com/matreshka-dev/agents--skill).

## Форма входа: мгновенный UI и защита от повторной отправки

Типичный сценарий: форма с полями `login`, `password` и флагом `loading`. На клик нужно сразу показать состояние загрузки и при этом не отправить запрос повторно, если пользователь нажал кнопку ещё раз.

```ts
import {
  button,
  Page,
  PasswordInputKind,
  passwordInput,
  ServerAction,
  text,
  TextInputKind,
  textInput,
} from "@matreshka/bff/components";
import { createContext } from "@matreshka/bff/core";
import { when } from "@matreshka/bff/core/conditions";
import { z } from "zod";

class SignInPage extends Page {
  context = createContext({
    schema: z.object({
      login: z.string(),
      password: z.string(),
      loading: z.boolean(),
    }),
    data: async () => ({
      login: "",
      password: "",
      loading: false,
    }),
  });

  protected title() {
    return "Вход";
  }

  protected content() {
    return [
      textInput(
        { kind: TextInputKind.Email, placeholder: "Email" },
        this.context.ref("login"),
      ),
      passwordInput(
        {
          kind: PasswordInputKind.CurrentPassword,
          placeholder: "Пароль",
        },
        this.context.ref("password"),
      ),
      button(
        {
          onClick: [
            // Сразу на клиенте; sync: false — серверу клиентский true не нужен.
            this.context.local.set({ loading: true }, { sync: false }),
            // На сервер уходит только если в момент клика loading ещё false.
            new ServerAction(
              () => {
                // авторизация...
                this.context.set({ loading: false });
              },
              {
                conditions: [when.equals(this.context.ref("loading"), false)],
              },
            ),
          ],
          rules: [
            {
              conditions: [when.equals(this.context.ref("loading"), true)],
              overrides: {
                content: [text("Входим...")],
              },
            },
          ],
        },
        [text("Войти")],
      ),
    ];
  }
}
```

Что происходит при первом клике (`loading === false`):

1. клиент отбирает оба действия — у `context.local.set` условий нет, у `ServerAction` условие выполняется;
2. `context.local.set` сразу пишет `loading: true` в клиентское зеркало Context → `rules` меняют текст кнопки на «Входим...» без задержки сети;
3. `ServerAction` всё равно выполняется: он уже был в списке до записи `loading`, поэтому порядок в массиве здесь не мешает.

При повторном клике, пока `loading === true`:

- `context.local.set` снова выполнится (условия нет), но значение уже `true`;
- `ServerAction` клиент пропустит — условие `loading == false` не выполняется, лишний запрос на BFF не уйдёт.

Так решаются сразу две задачи: мгновенная реакция UI и защита от повторной отправки формы.

## Что читать дальше

**Следующий обязательный шаг:** [Layout](layout.md) — правила компоновки
компонентов.

Дополнительно:

- [sync в local-действиях Context](context-local-sync.md) — `{ sync: false }` для hover и form loading;
- [Component instances](../advanced/component-instance.md) — instance id и команды;
- [Platform API](../reference/platforms.md) — API клиентских платформ.
