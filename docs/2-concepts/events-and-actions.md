# События и действия

Событие — сигнал от клиента: пользователь нажал кнопку, отправил форму, прокрутил список, или компонент появился на экране. На событие можно повесить два вида реакций:

- **серверный обработчик** — функция, которая выполняется на BFF. Нужна для бизнес-решений, обращений к сервисам и любой серверной логики;
- **локальное действие** (`LocalAction`) — заранее заданное действие, которое клиент выполняет сам, без запроса к серверу: изменить контекст, запустить анимацию, скопировать текст.

## Пример

```ts
import { button, text } from "@matreshka/bff/components";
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

На одно событие можно передать массив реакций. Здесь анимация выполняется на клиенте, а отправка аналитики — на BFF.

## Серверные обработчики

Обработчик получает `instance` — конкретный инстанс компонента на клиенте, который вызвал событие. Подробнее об инстансах — в [Component и ComponentInstance](../advanced/component-instance.md).

```ts
button(
  {
    onClick: async ({ instance }) => {
      await this.draftService.save(this.context.get("draft"));
      // instance.id — id инстанса на клиенте, instance.component — объект компонента на BFF
    },
  },
  [text("Сохранить")],
);
```

### Ошибки в асинхронных обработчиках

Фреймворк matreshka перехватывает ошибку, только если обработчик вернул promise. Тогда и синхронный `throw`, и ошибка после `await` внутри `async`-функции попадают в `client.error$`, а не в `unhandledRejection`.

Не прячьте promise за `void`: обработчик вернёт `undefined`, и BFF ошибку не увидит.

```ts
// Плохо: ошибка уйдёт в unhandledRejection
onClick: () => {
  void this.save();
};

// Хорошо: ошибка возвращённого promise будет перехвачена
onClick: () => this.save();
```

### Данные события

Некоторые события передают данные. Например, прокрутка страницы сообщает размеры и текущее смещение:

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
    return [text("Прокрутите вниз")];
  }
}
```

## События жизненного цикла

`onShow`, `onHide`, `onEnter`, `onLeave`, `onMouseEnter` и `onMouseLeave` данных не передают. Клиент сообщает только id инстанса компонента.

- `onShow` — после первой отрисовки обычного компонента на клиенте;
- `onHide` — при удалении обычного компонента, перед удалением из DOM;
- `onEnter` — после первой отрисовки `Page`, `Dialog` или `Popover`;
- `onLeave` — когда `Page`, `Dialog` или `Popover` начал уходить. Клиент сразу запускает локальные действия, а BFF сразу выполняет серверные обработчики;
- `onMouseEnter` и `onMouseLeave` — при наведении курсора на компонент и уходе с него.

У обычных компонентов есть `conditions`, поэтому они появляются и исчезают в уже показанном интерфейсе — отсюда `onShow` и `onHide`. У страниц и слоёв `conditions` нет, их жизненный цикл описывают `onEnter` и `onLeave`. Подробнее — в [Компонентах](components.md#страницы-и-слои-entry-компоненты).

Реакция на наведение без запроса к серверу:

```ts
stack(
  {
    onMouseEnter: this.context.local.set({ hovered: true }, { sync: false }),
    onMouseLeave: this.context.local.set({ hovered: false }, { sync: false }),
  },
  [text("Наведите курсор")],
);
```

Готовый рецепт — в [Рецептах](../3-api/recipes/cookbook.md), раздел «Наведение курсора».

## Изменение контекста на клиенте

Локальные действия контекста меняют копию контекста на клиенте сразу, без ожидания сервера. По умолчанию изменение затем отправляется на BFF.

```ts
button({ onClick: this.context.local.set({ dirty: true }) }, [
  text("Пометить черновик"),
]);
button({ onClick: this.context.local.toggle("enabled") }, [
  text("Переключить"),
]);
button({ onClick: this.context.local.inc("quantity") }, [text("Добавить")]);
button({ onClick: this.context.local.dec("quantity") }, [text("Убрать")]);
button({ onClick: this.context.local.set({ dirty: true, step: 2 }) }, [
  text("Сохранить черновик"),
]);

// Если ссылка уже есть, например в forEach:
enabledRef.local.toggle();
quantityRef.local.dec();
```

Не путайте два вида записи:

- `context.set` и `ref.set` — запись на BFF внутри серверного обработчика;
- `context.local.set` и `ref.local.set` — локальное действие, которое выполнит клиент.

`local.set` принимает те же данные, что `context.set`: несколько путей через точку одним объектом. Значением может быть обычное значение нужного типа или ссылка `ContextRef` совместимого типа. Ссылка читается на клиенте в момент выполнения, поэтому берётся её актуальное значение:

```ts
const sourceEnabled = this.context.ref("sourceEnabled");

button({ onClick: this.context.local.set({ enabled: sourceEnabled }) }, [
  text("Взять значение"),
]);
```

- `toggle` есть и у `context.local.toggle(path)`, и у `ref.local.toggle()`, и работает с полями `boolean`.
- `inc` и `dec` — `context.local.inc(path, step?)`, `context.local.dec(path, step?)`, `ref.local.inc(step?)` и `ref.local.dec(step?)` — работают с числами. `step` по умолчанию `1` и тоже может быть числовой ссылкой.

### Синхронизация с сервером

Без флага `{ sync: false }` путь локального действия, как и путь поля ввода, должен быть в `schema` контекста: изменение уходит на BFF, а BFF применяет только ключи из схемы. TypeScript не даст вызвать действие для пути вне схемы.

С `{ sync: false }` меняется только копия на клиенте, на BFF ничего не отправляется, и путь в схему не включают. Так делают, когда серверу не важно текущее клиентское значение: наведение курсора, блокировка формы на время отправки. BFF по-прежнему может записать этот ключ через `ref.set` или `context.set`.

```ts
// Блокировка на клиенте: серверу true не нужен, сброс — loadingRef.set(false) на BFF
loadingRef.local.set(true, { sync: false });
```

Подробнее — в [sync в локальных действиях контекста](../3-api/context-local-sync.md) и [Контексте](context.md#схема).

## Анимации

`local.animate` запускает анимацию на клиенте. Эффекты: `Opacity`, `Blur`, `BackdropBlur`, `TranslateX`, `TranslateY`, `Rotate` (в градусах). Можно задать число повторов `iterations` и направление `direction`.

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

Бесконечную анимацию (`AnimationIterations.Infinite`) клиент не ждёт и отменяет, когда компонент скрывается или уходит. Не ставьте её на `onHide` и `onLeave`: анимация ухода должна заканчиваться.

## Условия у действий

У каждого действия тоже могут быть `conditions`. Они решают не видимость компонента, а то, выполнится ли конкретное действие: компонент виден, событие произошло, но действие пропускается, если его условия не выполнены.

```ts
import { local } from "@matreshka/bff/core";
import { when } from "@matreshka/bff/core/conditions";
import { ServerAction } from "@matreshka/bff/components";

button(
  {
    onClick: local.writeTextToClipboard("Скопировано", {
      conditions: [when.equals(this.context.ref("canCopy"), true)],
    }),
  },
  [text("Копировать")],
);

local.animate({
  duration: 180,
  effects: {
    [ComponentAnimationEffect.Opacity]: { 0: 0, 100: 1 },
  },
  conditions: [when.equals(this.context.ref("highlight"), true)],
});

new ServerAction(
  () => {
    this.context.set({ submitted: true });
  },
  {
    conditions: [when.equals(this.context.ref("enabled"), true)],
  },
);
```

Правила для всех действий одинаковые:

- без `conditions` или с пустым списком действие выполняется всегда;
- все условия должны выполниться одновременно;
- если хотя бы одно не выполнено, действие пропускается.

### Где проверяются условия

И локальные действия, и `ServerAction` проверяются только на клиенте — до запуска действия или отправки события на BFF. Это экономит лишние запросы и опирается на клиентскую копию контекста.

BFF условия не перепроверяет. Поэтому они не защищают от злоупотреблений и не гарантируют бизнес-правила: к моменту вызова обработчика контекст мог устареть, а клиент мог изменить его сам. Права, лимиты и защиту от повторов проверяйте в серверном обработчике или сервисе по актуальным данным. Для AI-агента это правило описано в скилле `server-action-validate-in-handler` в [agents--skill](https://github.com/matreshka-dev/agents--skill).

Как клиент выбирает серверные обработчики:

- Порядок реакций на событие одинаков на клиенте и на BFF.
- Клиент сначала проверяет условия у всех реакций события и запоминает номера прошедших `ServerAction`.
- Если таких нет, на BFF ничего не отправляется. Иначе клиент передаёт эти номера в поле `handlers`, и BFF выполняет только их, не проверяя условия заново.
- Номера считаются по всему списку реакций, включая локальные действия между обработчиками. Поэтому на одно событие можно повесить несколько `ServerAction` со взаимоисключающими условиями: выполнится только подходящий.

Важно: клиент **сначала** отбирает действия по условиям и только потом выполняет отобранные. Все условия смотрят на одно и то же исходное состояние контекста, а не на результат соседних локальных действий. Порядок действий в массиве на отбор не влияет.

## Пример: форма входа без двойной отправки

Форма с полями `login`, `password` и флагом `loading`. При клике нужно сразу показать загрузку и не отправить запрос второй раз, если пользователь нажмёт снова.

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
    data: async (): Promise<{
      login: string;
      password: string;
      loading: boolean;
    }> => ({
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
            // Сразу на клиенте; серверу клиентский true не нужен.
            this.context.local.set({ loading: true }, { sync: false }),
            // Уходит на сервер, только если в момент клика loading ещё false.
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

При первом клике, пока `loading === false`:

1. Клиент отбирает оба действия: у `local.set` условий нет, условие `ServerAction` выполнено.
2. `local.set` сразу записывает `loading: true` в клиентскую копию, и `rules` меняют надпись на «Входим...» без ожидания сети.
3. `ServerAction` всё равно выполняется: он попал в отбор до записи `loading`.

При повторном клике, пока `loading === true`, `local.set` выполнится снова без последствий, а `ServerAction` клиент пропустит — лишний запрос на BFF не уйдёт. Так одновременно получаются мгновенная реакция интерфейса и защита от повторной отправки.

## Дальше

- [Раскладка](layout.md) — как располагать компоненты.
- [sync в локальных действиях контекста](../3-api/context-local-sync.md) — `{ sync: false }` для наведения и блокировки формы.
- [Платформы](../3-api/platforms.md) — команды клиентских платформ.
- [Component и ComponentInstance](../advanced/component-instance.md) — id инстансов и команды компонентам.
