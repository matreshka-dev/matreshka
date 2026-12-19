# Раскладка

Раскладка в matreshka строится из контейнеров. Основной — `stack`: он располагает дочерние компоненты в одну линию, по вертикали или горизонтали, как flex-контейнер. Для двумерной сетки есть `grid`. Короткие обёртки `row`, `column`, `surface` и `button` — тот же `stack` с готовыми настройками.

Если компоненты нужно расставить в произвольных точках плоскости и двигать или масштабировать вид, используйте `board`. Это не flex и не сетка: у каждой карточки свои координаты `x` и `y`, а `center` и `zoom` задают камеру так же, как у `map`. Подробности — в [Каталоге компонентов](../3-api/components-list.md).

## Пример

Перечисления `StackDirection`, `StackCrossAxisAlign`, `Overflow`, `FlexWrap` и `SafeAreaSide` импортируются из `@matreshka/bff/components`.

```ts
column({ gap: 16, padding: 16 }, [
  row({ gap: 12, align: { cross: StackCrossAxisAlign.Center } }, [
    text("Заказ №42"),
    stack({ flexItem: { grow: 1 } }, []),
    button([text("Оплатить")]),
  ]),
  grid({ columns: [1, 1], gap: 12 }, [
    button([text("Отмена")]),
    button([text("Сохранить")]),
  ]),
]);
```

## Начало и конец вместо «лево» и «право»

Направления в API называются `start` и `end`, а не `left` и `right`. Так один и тот же код BFF работает и для интерфейсов слева направо (LTR), и справа налево (RTL).

Направление зависит от языка пользователя. Для русского и английского `start` — слева, `end` — справа. Для арабского (`language: "ar"` в `client-state`) клиент может включить RTL, и тогда `start` окажется справа, а `end` — слева. Если кнопку нужно поставить в конец строки, пишите `end`, а не «справа».

## `stack`

```ts
stack(
  {
    direction: StackDirection.Vertical,
    gap: 16,
    padding: 16,
    overflow: Overflow.Auto,
  },
  [text("Первый блок"), text("Второй блок")],
);
```

Самые частые настройки:

- `direction` — ось: `StackDirection.Vertical` или `StackDirection.Horizontal`;
- `align.main` и `align.cross` — выравнивание по главной и поперечной оси;
- `gap` — расстояние между дочерними элементами;
- `padding` — внутренние отступы;
- `safeArea` — стороны, на которых к отступу добавляется системный отступ устройства;
- `flexItem` — размер контейнера внутри родительского `stack`;
- `overflow` — поведение при переполнении: `auto`, `hidden`, `scroll` и другие;
- `scroll.padding` — отступ области прокрутки;
- `wrap` — перенос элементов на новые строки;
- `surface` — фон поверхности;
- `outline` — внешний контур;
- `radius` — скругление;
- `overlays` — слои поверх контейнера, см. [Overlays](overlays.md);
- `disabled` — отключённое состояние;
- `onClick`, `onKeyDown`, `onScroll`, `onResize` — события контейнера.

Полный список — в [Каталоге компонентов](../3-api/components-list.md).

### Выравнивание

```ts
stack(
  {
    direction: StackDirection.Horizontal,
    align: {
      main: StackMainAxisAlign.Center,
      cross: StackCrossAxisAlign.Center,
    },
  },
  [text("По центру"), text("По центру")],
);
```

### `padding`

`padding` задают числом, осями `vertical` и `horizontal` или отдельными сторонами `top`, `bottom`, `start`, `end`. Ось задаёт значение для пары сторон, а её «чужие» стороны можно указать отдельно. Например, `{ horizontal: 16, bottom: 8 }` вместо трёх ключей или `{ vertical: 12, start: 20 }`, когда отличается одна сторона. Ось и стороны той же пары (`horizontal` вместе со `start` или `end`) совмещать нельзя.

### `flexItem`

`flexItem` задаёт размер компонента вдоль оси родительского `stack`: в колонке это высота, в строке — ширина.

- `{ grow: 1 }` — доля свободного места (`flex-grow`);
- `{ basis: 56 }` — размер. Число больше `1` считается логическими пикселями;
- вместо числа можно передать `{ value, unit }` или явно задать `grow` и `shrink`.

```ts
import { column, stack, text } from "@matreshka/bff/components";
import { DimensionalUnit } from "@matreshka/bff/core";

column([
  stack({ flexItem: { basis: 240 } }, [text("Боковая панель")]),
  stack({ flexItem: { grow: 1 } }, [text("Контент")]),
]);

stack(
  {
    flexItem: {
      basis: { value: 50, unit: DimensionalUnit.Percent },
    },
  },
  [text("Половина родителя")],
);
```

Число в `basis` BFF превращает в `{ value, unit: px }`. Явный `{ value, unit }` нужен для других единиц: `px`, `%`, `rem`, `em`, `vw`, `vh`, `vmin`, `vmax`. Фиксированный `basis` без `grow` и `shrink` не растягивается и не сжимается.

Пиксели на BFF клиент при отрисовке переводит в `rem`. Так интерфейс масштабируется вместе с базовым размером шрифта и настройками доступности.

### Прокрутка

`Overflow.Auto` делает контейнер прокручиваемым, `Overflow.Hidden` обрезает содержимое и запрещает сжатие контейнера. Без `overflow` клиент ведёт себя как при `auto`. Поэтому `stack` — основа для лент, списков и бесконечной прокрутки.

```ts
stack(
  {
    overflow: Overflow.Auto,
    scroll: { padding: { bottom: 24, horizontal: 16 } },
    onScroll: ({ payload }) => {
      console.log(payload.offset);
    },
  },
  [text("Длинный список")],
);
```

`scroll.padding` — это CSS `scroll-padding`: отступ, который учитывают привязка прокрутки и `scrollIntoView`. Значения задаются так же, как у `padding`.

### Перенос строк

`wrap` задаёт `flex-wrap`: остаются ли элементы на одной линии или переносятся.

```ts
stack(
  {
    direction: StackDirection.Horizontal,
    wrap: FlexWrap.Wrap,
    gap: 8,
  },
  [text("A"), text("B"), text("C")],
);
```

Без `wrap` используется `nowrap`. `FlexWrap.Balance` — перенос с равномерным распределением по строкам, `FlexWrap.BalanceWrapReverse` — то же с обратным порядком строк.

## Безопасная зона

Безопасная зона (safe area) — системные отступы устройства: вырез камеры, скругления экрана, полоса жестов. Её включают явно массивом `safeArea` у `stack` и его обёрток `row`, `column`, `surface`, `button`. Стороны: `SafeAreaSide.Top`, `SafeAreaSide.Bottom`, `SafeAreaSide.Start`, `SafeAreaSide.End`.

```ts
stack(
  {
    padding: { top: 16, bottom: 16, start: 12, end: 12 },
    safeArea: [
      SafeAreaSide.Top,
      SafeAreaSide.Bottom,
      SafeAreaSide.Start,
      SafeAreaSide.End,
    ],
  },
  [text("Контент")],
);
```

BFF указывает только стороны, а величину отступа определяет клиент по браузеру и платформе. На каждой отмеченной стороне итоговый отступ равен `padding + safe area`, поэтому безопасная зона работает и без `padding`. `Start` и `End` — логические стороны, `Left` и `Right` передавать не нужно.

Положение элемента на экране не учитывается: каждый контейнер с `safeArea`, в том числе вложенный, добавляет отступы сам. Так BFF явно управляет полноэкранными страницами, содержимым диалогов и контейнерами в overlays.

### `flexItem`, `padding` и `safeArea` вместе

Пиксельный `basis` задаёт размер контейнера целиком, вместе с `padding`. Безопасная зона прибавляется к `padding` на той же стороне, поэтому место под контент уменьшается:

```text
контент = basis − padding по оси − safe area по оси
```

Например, при `flexItem: { basis: 56 }` и вертикальном `padding: 16` под контент остаётся `24`. Если добавить `safeArea: [SafeAreaSide.Bottom]`, системный отступ сожмёт контент ещё сильнее. Его величина известна только клиенту, поэтому заложить её в `basis` на BFF нельзя.

При `{ grow: 1 }` такой проблемы нет: `padding` и безопасная зона остаются внутри доли свободного места. Конфликтуют стороны вдоль оси родителя: в колонке — `Top` и `Bottom`, в строке — `Start` и `End`.

Не совмещайте пиксельный `flexItem` и `safeArea` на одном контейнере. Вынесите безопасную зону во внешнюю обёртку без `flexItem` и без `padding`:

```ts
column(
  {
    safeArea: [SafeAreaSide.Bottom],
  },
  [
    surface(
      {
        direction: StackDirection.Horizontal,
        flexItem: { basis: 56 },
        padding: { horizontal: 16 },
      },
      [text("Нижняя панель")],
    ),
  ],
);
```

Внешний контейнер вырастает на системный отступ, а внутренний сохраняет свой размер. `padding` тоже оставляйте на внутреннем контейнере.

## Обёртки над `stack`

У `stack` много параметров, поэтому для частых случаев есть готовые обёртки.

| Обёртка   | Что это                                                                      |
| --------- | ---------------------------------------------------------------------------- |
| `column`  | вертикальный `stack`                                                          |
| `row`     | горизонтальный `stack`                                                        |
| `surface` | `stack` с фоном поверхности (`surface: true`) — для карточек, блоков, секций  |
| `button`  | горизонтальный `stack` с фоном, без прокрутки и с содержимым по центру        |

```ts
column([text("Первый"), text("Второй")]);
row([text("Первый"), text("Второй")]);
surface({ padding: 16 }, [text("Карточка")]);
button([text("Сохранить")]);
```

`column([...])` по смыслу то же, что `stack({ direction: StackDirection.Vertical }, [...])`.

Если в проекте повторяется один и тот же паттерн, оформите свою обёртку:

```ts
export function card(
  options: Omit<StackInitConfig<any>, "content" | "surface" | "padding"> = {},
  content: StandaloneComponent[],
) {
  return stack(
    {
      surface: true,
      padding: 16,
      gap: 12,
      ...options,
    },
    content,
  );
}

card({}, [text("Заголовок"), text("Описание")]);
```

## `grid`

`grid` — двумерная сетка. В отличие от `stack`, где размеры распределяются по свободному месту на одной оси, в `grid` вы заранее описываете колонки. Поэтому задачи вроде «две колонки ровно одинаковой ширины» или «структура таблицы» в `grid` решаются проще и надёжнее.

```ts
grid(
  {
    columns: [1, 1],
    gap: 12,
  },
  [button([text("Отмена")]), button([text("Сохранить")])],
);
```

Настройки:

- `columns` — описание колонок, главная настройка;
- `gap` — расстояние между ячейками: число или `{ row?, column? }`, если промежутки по вертикали и горизонтали разные;
- `surface` — фон;
- `flexItem` — размер самого `grid` внутри родительского `stack`;
- `gridItem` у дочерних компонентов — размещение конкретной ячейки.

### `columns`

- Число — равномерная сетка: `columns: 2`.
- Массив размеров — явная структура: `columns: [1, 1, 1]`. В массиве можно смешивать числа, `GridColumnSize.Auto`, `GridColumnSize.MinContent`, `GridColumnSize.MaxContent` и диапазоны `{ min, max }`. Перечисления `GridColumnSize` и `GridTemplateColumns` импортируются из `@matreshka/client-bff-protocol/enums/grid-column-size` и `@matreshka/client-bff-protocol/enums/grid-template-columns`.
- `GridTemplateColumns.Subgrid` — вложенная сетка наследует колонки родительской.

```ts
grid(
  {
    columns: [GridColumnSize.MinContent, 1, 1, 1],
    gap: 8,
  },
  [text("ID"), text("Имя"), text("Телефон"), text("Сайт")],
);

grid(
  {
    columns: [{ min: 160, max: 320 }, 1],
  },
  [text("Первая колонка"), text("Вторая колонка")],
);
```

В первом примере первая колонка сжимается по содержимому, а остальные делят оставшееся место поровну — как в обычной таблице.

### `gridItem`

`grid` управляет сеткой целиком, а `gridItem` — местом конкретного элемента: `columnStart`, `columnEnd`, `rowStart`, `rowEnd`. Так делают ячейки на несколько колонок или строк.

```ts
text(
  {
    gridItem: {
      columnStart: 1,
      columnEnd: { span: 2 },
    },
  },
  "Занимает две колонки",
);
```

### Строка таблицы как ссылка

Чтобы вся строка таблицы стала ссылкой:

1. Вложите `grid` строки прямо во внешний `grid`.
2. Растяните его от первой до последней линии сетки через `gridItem`.
3. Унаследуйте колонки через `subgrid`.
4. Задайте `link` этому вложенному `grid`.

```ts
grid(
  {
    columns: [GridColumnSize.MinContent, 1, 1],
    gap: 8,
  },
  [
    text("ID"),
    text("Имя"),
    text("Статус"),
    forEach({
      ref: this.context.ref("users"),
      track: (user: UserSummary) => `${user.id}`,
      generator: ({ ref: userRef }) => [
        grid(
          {
            columns: GridTemplateColumns.Subgrid,
            gridItem: {
              columnStart: 1,
              columnEnd: -1,
            },
            link: {
              value: `./${userRef.ref("id").toString()}`,
            },
          },
          [
            text(userRef.ref("id")),
            text(userRef.ref("name")),
            text(userRef.ref("status")),
          ],
        ),
      ],
    }),
  ],
);
```

`generator` возвращает вложенный `grid` как корень строки: он одновременно строка таблицы и ссылка. `columnEnd: -1` привязывает его к последней линии сетки при любом числе колонок. Промежуточный `stack` здесь не нужен: он разрывает прямую связь с родителем, без которой `subgrid` не работает. Адрес ссылки собирается из `ContextRef` через `toString()`.

## Что выбрать

- `stack` — одномерная раскладка со своими настройками `gap`, `align`, `padding`, прокрутки.
- `row`, `column`, `surface`, `button` — частые варианты `stack`, чтобы писать короче.
- `grid` — по-настоящему двумерная раскладка, где важны колонки и место в сетке.
- `board` — свободное размещение на плоскости с камерой.

## Дальше

- [Overlays](overlays.md) — слои поверх компонентов и страниц.
- [Каталог компонентов](../3-api/components-list.md) — все свойства `stack`, `grid` и `board`.
