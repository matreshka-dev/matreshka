# Overlays

`Overlays` в matreshka — это механизм размещения компонента поверх другого визуального слоя. Это отдельная концепция, потому что overlays встречаются сразу в нескольких местах:

- у обычных компонентов, например у `stack`;
- у `entry`-компонентов, таких как `Page`, `Dialog`, `Popover`;
- у `clientPlatform` через `setOverlays()`.

Из-за этого overlays лучше воспринимать не как частную настройку одного компонента, а как общий способ наложить один UI-элемент поверх другого контекста отображения.

## Базовая форма overlay

На BFF overlay — класс (не наследник `Component`) с фабрикой `overlay()`:

```ts
overlay({
  anchors: [OverlayAnchor.Bottom, OverlayAnchor.End],
  component: floatingActionComponent,
  priority: 500, // optional
  surface: true, // optional — класс `.surface` на host
  colors: { [ColorRole.Background]: token }, // optional — paint / наследование на host
  conditions: [server.disconnected()], // optional — показ host-слоя
  onShow: local.animate({ ... }), // optional — lifecycle host
  onHide: local.animate({ ... }), // optional
});
```

В массивах `overlays` / `overlays()` / `setOverlays` допустимы только экземпляры класса (`overlay(...)` или `new Overlay(...)`), не plain object.

На проводе (client) форма такая:

```ts
type Overlay<TComponent> = {
  id: string;
  anchors: [OverlayAnchor, ...OverlayAnchor[]];
  component: TComponent;
  priority?: number;
  surface?: boolean;
  colors?: Partial<Record<ColorRole, string>>;
  conditions?: Condition[];
  interactions?: Partial<Record<"show" | "hide", ServerComponentInteraction[]>>;
};
```

У overlay всегда есть:

- `id` — instance id слоя (track, view-transition, target анимаций host);
- `anchors` — якоря позиционирования;
- `component` — компонент, который будет отображаться поверх.

Опционально:

- `priority` — порядок в DOM и CSS `z-index` на клиенте (default `500`). Меньше — раньше в DOM и ниже по слою;
- `surface` — класс `.surface` на host (рисует `background` / `mask-image` из CSS vars);
- `colors` — color token id по ролям на host (как у Component); без `surface: true` фон host не рисуется, vars наследуются детям;
- `conditions` — условия показа **host**-слоя (`div.overlay`), не вложенного component;
- `interactions.show` / `interactions.hide` — lifecycle слоя (обычно `local.animate`, в т.ч. `BackdropBlur` / `Opacity` на host).

Клики и остальная событийная модель остаются на `component`.

## `OverlayAnchor`

Доступные якоря:

- вертикальные: `Top`, `Middle`, `Bottom`
- горизонтальные: `Start`, `Center`, `End`

В горизонтальном позиционировании намеренно используются `Start` и `End`, а не `Left` и `Right`. matreshka изначально рассчитана не только на LTR-интерфейсы, но и на RTL. Поэтому `Start` означает начало строки в текущем направлении интерфейса, а `End` — конец строки.

Практически:

- в LTR `Start` обычно соответствует левому краю, а `End` — правому;
- в RTL `Start` обычно соответствует правому краю, а `End` — левому.

Например, для русского или английского интерфейса `OverlayAnchor.End` обычно будет означать правый край. Для арабского интерфейса, где направление чтения справа налево, тот же `OverlayAnchor.End` будет означать левый край.

Пример:

```ts
overlay({
  anchors: [OverlayAnchor.Bottom, OverlayAnchor.End],
  component: floatingActionComponent,
});
```

Это означает: расположить overlay внизу у края `End` относительно доступной области данного контейнера. В LTR это будет нижний правый угол, а в RTL — нижний левый.

## Как мысленно понимать overlays

Полезная модель такая:

- есть некоторый контейнер или visual host;
- поверх него можно положить еще один компонент;
- `anchors` задают, где именно этот overlay должен быть закреплен;
- `conditions` / `onShow` / `onHide` относятся к **слою** (host), а layout/контент — к `component`.

Это не то же самое, что `Popover`, потому что у `Popover` есть отдельный якорный компонент и своя логика открытия. Overlay — это именно встроенный механизм наложения компонента поверх контейнера или entry-узла.

## Порядок в DOM и Tab

Якоря задают и **визуальное** место (CSS), и **bucket** относительно основного содержимого: клиентский `app-overlays` сам размещает в DOM overlays с `Top` (и аналогичные «верхние» связки) до контента, с `Bottom` — после, чтобы Tab/Shift+Tab шли сверху вниз без ручного `tabindex`. Внутри bucket порядок: `priority` (default `500`), затем ранги якорей, затем индекс в массиве. Тот же `priority` клиент пишет в CSS `z-index`. Полные правила — в [`../architecture/overlay-dom-order.md`](../architecture/overlay-dom-order.md).

## Overlays у обычных компонентов

У обычных контейнерных компонентов overlays чаще всего используются как часть их собственных свойств. Например, у `stack` есть `overlays`.

Пример:

```ts
stack(
  {
    overlays: [
      overlay({
        anchors: [OverlayAnchor.Top, OverlayAnchor.End],
        component: badgeComponent,
      }),
    ],
  },
  [text("Карточка")],
);
```

Здесь overlay привязан к конкретному контейнеру `stack` и рендерится поверх него.

Когда это полезно:

- бейдж поверх карточки;
- локальная кнопка действия в углу блока;
- счетчик, иконка или маркер поверх изображения/контейнера.

## Overlays у `Page`

У `Page` overlays задаются через метод `overlays()` и относятся ко всей странице.

Пример:

```ts
protected overlays() {
  return [
    overlay({
      anchors: [OverlayAnchor.Bottom, OverlayAnchor.Center],
      component: floatingActionComponent,
    }),
  ];
}
```

Это хороший вариант, когда overlay должен жить на уровне страницы, а не быть частью конкретного контейнера внутри нее.

Типичные сценарии:

- floating action button;
- нижняя плавающая панель;
- плавающий индикатор или snackbar-подобный блок.

## Overlays у `Dialog` и `Popover`

У `Dialog` и `Popover` тоже есть собственные `overlays`.

Пример для `Dialog`:

```ts
new Dialog({
  content: [text("Подтвердите действие")],
  overlays: [
    overlay({
      anchors: [OverlayAnchor.Top, OverlayAnchor.End],
      component: closeButtonComponent,
    }),
  ],
});
```

Такой подход полезен, когда поверх самого dialog/popover нужно разместить дополнительный управляющий UI:

- кнопку закрытия;
- дополнительный action;
- локальный индикатор состояния.

## Overlays у `clientPlatform`

Третий уровень — платформенные overlays через `currentClientPlatform().setOverlays(...)`.

Пример:

```ts
currentClientPlatform().setOverlays([
  overlay({
    anchors: [OverlayAnchor.Bottom, OverlayAnchor.Center],
    component: floatingActionComponent,
  }),
]);
```

Это уже не overlay конкретного контейнера или страницы, а overlay на уровне клиентской платформы.

Полезно, когда элемент должен жить глобально:

- поверх всего приложения;
- независимо от текущего контейнера страницы;
- как platform-level action bar или глобальная floating-кнопка.

## Разница между тремя уровнями

### 1. Overlay у обычного компонента

Привязан к конкретному компоненту, например к `stack`.

Хорошо подходит для локальных наложений внутри одного блока.

### 2. Overlay у `Page` / `Dialog` / `Popover`

Относится ко всему entry-слою.

Хорошо подходит для FAB, панелей и контролов, которые должны жить на уровне экрана или модального окна.

### 3. Overlay у `clientPlatform`

Глобален относительно клиента.

Хорошо подходит для UI, который не должен исчезать при смене страницы.

## Conditions и анимации слоя

Полный экранный «нет связи» и похожие mask-слои задавай на самом overlay, а не на inner `surface`.

### `BackdropBlur` только на host overlay

`ComponentAnimationEffect.BackdropBlur` — это CSS `backdrop-filter`: он размывает то, что **нарисовано позади элемента**. Host overlay (`div.overlay`) — внешний слой над страницей/контейнером; вложенный `component` лежит уже внутри этого слоя.

Если повесить `BackdropBlur` на вложенный `surface` / `stack`, фильтр чаще всего видит только содержимое **внутри** overlay (фон и соседей host), а не UI под оверлеем. Размытие фона приложения / страницы нужно задавать в **`onShow` / `onHide` самого `overlay()`**, на host.

Для frosted chrome (шапка/подвал поверх скролла) **blur, фон и `mask` должны быть на одном узле** — на host: `surface: true` + `colors.Background` (токен с `mask`) + `BackdropBlur` в `onShow`. Layout и контролы — в `component` без своего full-bleed Background.

```ts
overlay({
  anchors: [OverlayAnchor.Top, OverlayAnchor.Start, OverlayAnchor.End],
  surface: true,
  colors: { [ColorRole.Background]: frostedHeaderColorToken },
  onShow: local.animate({
    duration: 0,
    effects: {
      [ComponentAnimationEffect.BackdropBlur]: { 0: 0, 100: 3 },
    },
  }),
  component: /* layout / controls без Background */,
});
```

Полный экранный mask-слой (например «нет связи») по-прежнему может красить вложенный `surface`, а blur держать на host:

```ts
overlay({
  anchors: [
    OverlayAnchor.Top,
    OverlayAnchor.Bottom,
    OverlayAnchor.Start,
    OverlayAnchor.End,
  ],
  priority: 1000,
  conditions: [server.disconnected()],
  onShow: [
    local.animate({
      duration: 0,
      effects: {
        [ComponentAnimationEffect.BackdropBlur]: { 0: 0, 100: 8 },
      },
    }),
    local.animate({
      duration: 300,
      effects: {
        [ComponentAnimationEffect.Opacity]: { 0: 0, 100: 1 },
      },
    }),
  ],
  onHide: local.animate({
    duration: 100,
    effects: {
      [ComponentAnimationEffect.Opacity]: { 0: 1, 100: 0 },
    },
  }),
  component: surface({ colors: { ... } }, [/* контент */]),
});
```

Итог: `conditions`, `BackdropBlur` и (для frosted) `surface`/`colors` — на overlay; контент и обычный layout — на `component`.
