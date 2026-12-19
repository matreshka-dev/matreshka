# Overlays

Overlay — компонент, размещённый поверх другого слоя: значок на карточке, плавающая кнопка на странице, панель «нет связи» поверх всего приложения. Overlays есть у обычных компонентов, у страниц, диалогов и поповеров и у клиентской платформы, поэтому это общая идея, а не настройка одного компонента.

Overlay — это не то же, что `Popover`: у поповера есть свой якорный компонент и логика открытия. Overlay просто накладывает компонент поверх контейнера или страницы.

## Пример

Значок в правом верхнем углу карточки:

```ts
import { overlay, OverlayAnchor, stack, text } from "@matreshka/bff/components";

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

Плавающая кнопка внизу по центру страницы:

```ts
export class CatalogPage extends Page {
  protected title() {
    return "Каталог";
  }

  protected content() {
    return [text("Список товаров")];
  }

  protected overlays() {
    return [
      overlay({
        anchors: [OverlayAnchor.Bottom, OverlayAnchor.Center],
        component: floatingActionComponent,
      }),
    ];
  }
}
```

## Устройство overlay

На BFF overlay создаёт функция `overlay()` или конструктор `new Overlay(...)`. В массивы `overlays`, `overlays()` и `setOverlays()` передаются только такие объекты, а не обычные объекты с полями.

```ts
overlay({
  anchors: [OverlayAnchor.Bottom, OverlayAnchor.End],
  component: floatingActionComponent,
  priority: 500, // необязательно
  surface: true, // необязательно — фон поверхности на слое
  colors: { [ColorRole.Background]: token }, // необязательно — цвета слоя
  conditions: [server.disconnected()], // необязательно — когда показывать слой
  onShow: local.animate({ ... }), // необязательно — появление слоя
  onHide: local.animate({ ... }), // необязательно — скрытие слоя
});
```

Без двух полей слой не создать:

- `anchors` — где закрепить overlay;
- `component` — что показать поверх.

Необязательные:

- `priority` — порядок слоя. Меньшее значение — ниже. По умолчанию `500`;
- `surface` — фон поверхности на самом слое;
- `colors` — цветовые токены по ролям, как у компонентов. `ColorRole` импортируется из `@matreshka/client-bff-protocol/enums/color-role`. Без `surface: true` фон слоя не рисуется, а цвета только наследуются вложенным компонентом;
- `conditions` — когда показывать слой;
- `onShow` и `onHide` — действия при появлении и скрытии слоя, обычно `local.animate`.

Клики и остальные события остаются на вложенном `component`. У слоя есть собственный id, по которому клиент отслеживает его и адресует анимации.

## Якоря

Вертикальные якоря: `Top`, `Middle`, `Bottom`. Горизонтальные: `Start`, `Center`, `End`.

`Start` и `End` вместо «лево» и «право» — для интерфейсов справа налево. В русском и английском `End` — правый край, в арабском — левый. Поэтому `Bottom` + `End` — нижний угол в конце строки: правый в LTR и левый в RTL.

Якоря задают место на экране. Порядок в DOM клиент вычисляет из них сам, чтобы переход по Tab шёл сверху вниз без ручного `tabindex`: верхние overlays идут до основного содержимого, нижние — после. Внутри группы порядок задают `priority`, затем якоря, затем позиция в массиве. Тот же `priority` клиент использует как CSS `z-index`. Полные правила — в [Порядке оверлеев в DOM и обходе по Tab](../architecture/overlay-dom-order.md).

## Уровни overlays

### У обычного компонента

У контейнеров вроде `stack` есть свойство `overlays`. Подходит для наложений внутри одного блока: значок на карточке, кнопка в углу, счётчик поверх картинки.

### У страницы, диалога и поповера

У `Page` overlays возвращает метод `overlays()`, они относятся ко всей странице: плавающая кнопка, нижняя панель, всплывающее уведомление.

У `Dialog` и `Popover` overlays задаются в конфигурации и относятся к самому окну:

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

Так размещают кнопку закрытия, дополнительное действие или индикатор состояния поверх окна.

### У платформы

```ts
import { currentClientPlatform } from "@matreshka/bff/platforms";

currentClientPlatform().setOverlays([
  overlay({
    anchors: [OverlayAnchor.Bottom, OverlayAnchor.Center],
    component: floatingActionComponent,
  }),
]);
```

Такой overlay живёт на уровне клиента: поверх всего приложения и независимо от текущей страницы. Подходит для глобальной панели действий или кнопки, которая не должна исчезать при переходах.

| Уровень                      | К чему привязан        | Когда подходит                                  |
| ---------------------------- | ---------------------- | ----------------------------------------------- |
| Обычный компонент            | к конкретному контейнеру | наложения внутри одного блока                 |
| `Page`, `Dialog`, `Popover`  | ко всему экрану или окну | плавающие кнопки, панели, кнопки закрытия     |
| Платформа                    | ко всему клиенту       | то, что не должно исчезать при смене страницы   |

## Условия и анимации слоя

Полноэкранные слои вроде «нет связи» задавайте на самом overlay, а не на вложенном компоненте.

`BackdropBlur` размывает то, что нарисовано **позади** элемента. Слой overlay — внешний элемент над страницей, а вложенный `component` лежит уже внутри него. Если повесить `BackdropBlur` на вложенный `surface` или `stack`, размоется содержимое внутри overlay, а не интерфейс под ним. Поэтому размытие фона задаётся в `onShow` и `onHide` самого `overlay()`.

Для полупрозрачной шапки или подвала поверх прокрутки размытие, фон и маска должны быть на одном элементе — на слое: `surface: true`, `colors` с ролью `Background` и `BackdropBlur` в `onShow`. Раскладка и кнопки — во вложенном `component` без собственного фона.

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
  component: headerControls, // раскладка и кнопки без фона
});
```

Полноэкранный слой может красить вложенный `surface`, а размытие держать на слое:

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
  component: surface({ colors: disconnectedSurfaceColors }, [
    text("Нет связи с сервером"),
  ]),
});
```

Итог: `conditions`, `BackdropBlur` и для полупрозрачных панелей `surface` и `colors` — на overlay; содержимое и обычная раскладка — на `component`.

## Дальше

- [Рецепты](../3-api/recipes/cookbook.md) — готовые примеры, в том числе диалоги и плавающая кнопка.
- [Каталог компонентов](../3-api/components-list.md) — `Dialog` и `Popover`.
- [Порядок оверлеев в DOM и обход по Tab](../architecture/overlay-dom-order.md) — как клиент расставляет слои.
