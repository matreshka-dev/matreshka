# Настройки клиента

`ClientSettings` — общие настройки приложения, которые BFF передаёт клиенту в сообщении `HandshakeMessage` при открытии сессии. В них задаются:

- название приложения;
- favicon и иконки PWA;
- аналитика;
- набор шрифтов;
- набор цветовых токенов.

Это не состояние конкретной страницы, а настройки всего клиентского приложения. Минимальный набор для первого экрана показан в разделе [Первое приложение](../1-install/first-app.md).

## Где передаются

Настройки передаются при подключении клиента, в вызове `initClient`:

```ts
const client = app.getClient(params);
app.initClient(client, params, (applicationId) => clientSettings);
```

Третий аргумент — функция `(applicationId: string) => ClientSettings`. Через неё можно отдавать разным приложениям разные настройки. После рукопожатия (handshake) с клиентом BFF отправляет `HandshakeMessage`, и клиент применяет настройки.

## Пример

```ts
import type { ClientSettings } from "@matreshka/bff/core";
import { ColorRole } from "@matreshka/client-bff-protocol/enums/color-role";
import { appFonts } from "./font-tokens";
import { selectBackgroundColorToken } from "./color-tokens/select-background";

export const clientSettings: ClientSettings = {
  appName: "Панель управления тестами",
  fonts: appFonts,
  colors: {
    registry: [selectBackgroundColorToken],
    default: {
      [ColorRole.Background]: selectBackgroundColorToken,
    },
  },
};
```

Этого достаточно, чтобы клиент получил название приложения, зарегистрировал шрифты и палитру и назначил глобальные цветовые роли элементу `html`.

## Тип `ClientSettings`

```ts
type ClientSettings = {
  appName: string;
  appShortName?: string;
  analytics?: {
    yandex?: {
      id: string;
    };
  };
  faviconUrl?: {
    png: string;
    svg?: string;
  };
  pwaIconUrl?: {
    png: string;
    svg?: string;
  };
  fonts: AppFontsConfig;
  colors: {
    registry: ColorToken[];
    default: Partial<Record<ColorRole, ColorToken>>;
  };
};
```

| Поле           | Нужно | Описание                                              |
| -------------- | ------------ | ----------------------------------------------------- |
| `appName`      | Да           | Название приложения                                   |
| `appShortName` | Нет          | Короткое название для PWA                             |
| `analytics`    | Нет          | Подключение аналитики на клиенте                      |
| `faviconUrl`   | Нет          | Ссылки на favicon                                     |
| `pwaIconUrl`   | Нет          | Иконки для установки PWA на главный экран             |
| `fonts`        | Да           | Шрифты и наборы шрифтов                               |
| `colors`       | Да           | Цветовые токены и глобальные роли                     |

## Поля

### `appName`

Название приложения. В вебе клиент использует его для meta-тега `app-name` и как `name` в PWA-манифесте, который создаётся на лету.

```ts
appName: "Delta Admin";
```

### `appShortName`

Короткое название. В вебе попадает в PWA-манифест как `short_name` — оно показывается на ярлыках, главном экране и в других местах, где длинное название не помещается.

```ts
appShortName: "Delta";
```

### `analytics`

Аналитика на стороне клиента. Сейчас поддерживается Яндекс.Метрика:

```ts
analytics: {
  yandex: {
    id: "12345678",
  },
}
```

Получив `HandshakeMessage`, клиент подключает скрипт Метрики. Это именно клиентская аналитика, серверной интеграции здесь нет.

### `faviconUrl`

Ссылки на favicon. Для `png` рекомендуемый размер — 180×180.

```ts
faviconUrl: {
  png: "https://example.com/favicon.png",
  svg: "https://example.com/favicon.svg",
}
```

В вебе клиент обновляет ссылки на favicon в документе. Если поле не задано, используются пути по умолчанию: `/favicon.svg` и `/favicon.png`.

### `pwaIconUrl`

Иконки для PWA и главного экрана устройства.

```ts
pwaIconUrl: {
  png: "https://example.com/pwa.png",
  svg: "https://example.com/pwa.svg",
}
```

В вебе они используются для `apple-touch-icon` (иконка на главном экране) и в PWA-манифесте. Для `png` не делайте прозрачный фон: иначе операционная система может подставить свой.

### `fonts`

Набор шрифтов приложения. Клиент:

- подключает шрифты, заданные через таблицу стилей;
- создаёт `@font-face` для шрифтов, заданных файлом;
- вычисляет набор шрифтов по умолчанию;
- применяет его ко всему документу.

Подробнее — в разделе [Шрифты](#шрифты).

### `colors`

Объект из двух частей:

- `registry` — список всех цветовых токенов `ColorToken[]`. Клиент регистрирует их при рукопожатии, чтобы по `id` находить токены, указанные в `colors` компонентов.
- `default` — глобальные роли по умолчанию, `Partial<Record<ColorRole, ColorToken>>`. Клиент назначает их элементу `document.documentElement`. От него цвета наследуют оверлеи платформы, компоненты без собственных `colors` и всё содержимое внутри `ServerComponentWrapper`.

`colors`, заданные у самого компонента, перекрывают `default` для этого компонента и его потомков.

Каждый токен из `default` и из `colors` компонентов должен быть в `registry`, иначе клиент не найдёт его по `id`.

## Шрифты

Поле `fonts` имеет тип `AppFontsConfig`:

```ts
type AppFontsConfig = {
  faces: Record<string, FontFaceToken>;
  stacks: {
    list: Record<string, FontStackToken>;
    default: string;
  };
};

type FontStackToken = {
  entries: string[];
  fontWeight?: number | string;
  fontSize?: number;
  lineHeight?: number;
};
```

### `faces`

`faces` — список отдельных начертаний шрифтов (font face):

```ts
faces: {
  inter: {
    family: "Inter",
    asset: {
      kind: "stylesheet",
      url: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
    },
  },
  systemUi: {
    family: "system-ui",
  },
  sansSerif: {
    family: "sans-serif",
  },
}
```

| Поле     | Описание                                                  |
| -------- | --------------------------------------------------------- |
| `family` | CSS `font-family`                                         |
| `weight` | Можно не указывать. Вес конкретного зарегистрированного начертания |
| `style`  | Можно не указывать. Например, `normal` или `italic`            |
| `asset`  | Источник шрифта                                           |

`weight` у начертания и `fontWeight` у набора шрифтов — разные вещи. `weight` описывает, какой вариант шрифта зарегистрирован, а `fontWeight` применяется к компоненту как CSS `font-weight`.

### Два способа подключить начертание

Через таблицу стилей (`stylesheet`) — клиент добавит в документ `<link rel="stylesheet">`. Удобно для Google Fonts и других готовых CSS-подключений:

```ts
inter: {
  family: "Inter",
  asset: {
    kind: "stylesheet",
    url: "https://fonts.googleapis.com/css2?family=Inter:...",
  },
}
```

Через файл (`file`) — клиент создаст `@font-face`. Удобно, когда вы сами раздаёте файлы шрифтов и хотите полностью ими управлять:

```ts
inter: {
  family: "Inter",
  weight: 400,
  asset: {
    kind: "file",
    url: "https://example.com/fonts/inter-400.woff2",
    format: "woff2",
  },
}
```

### `stacks`

`stacks` — именованные наборы шрифтов (font stack), которые потом назначаются компонентам:

```ts
stacks: {
  list: {
    app: {
      entries: ["inter", "systemUi", "sansSerif"],
      fontSize: 16,
      lineHeight: 24,
    },
    heading: {
      entries: ["montserrat", "systemUi", "sansSerif"],
      fontWeight: 700,
      fontSize: 24,
      lineHeight: 32,
    },
  },
  default: "app",
}
```

| Поле         | Описание                                                             |
| ------------ | -------------------------------------------------------------------- |
| `entries`    | Список `id` из `faces` или других наборов                            |
| `fontWeight` | Вес шрифта для этого набора                                          |
| `fontSize`   | Базовый размер текста в пикселях                                     |
| `lineHeight` | Высота строки в пикселях                                             |
| `default`    | `id` набора, который клиент применит как основной для документа     |

Клиент переводит `fontSize` и `lineHeight` в `rem` от базы `16px`: `fontSize: 24` превращается в `1.5rem`, `lineHeight: 32` — в `2rem`. В коде BFF удобно писать пиксели из макета, а интерфейс всё равно масштабируется вместе с базовым размером шрифта клиента.

### Полный пример шрифтов

```ts
import {
  AppFontsConfig,
  FontFaceStyle,
} from "@matreshka/client-bff-protocol/types/fonts";

export const appFonts: AppFontsConfig = {
  faces: {
    montserrat: {
      family: "Montserrat",
      asset: {
        kind: "stylesheet",
        url: "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap",
      },
    },
    inter: {
      family: "Inter",
      asset: {
        kind: "stylesheet",
        url: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
      },
    },
    interItalic: {
      family: "Inter",
      style: FontFaceStyle.Italic,
      asset: {
        kind: "stylesheet",
        url: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
      },
    },
    systemUi: {
      family: "system-ui",
    },
    sansSerif: {
      family: "sans-serif",
    },
  },
  stacks: {
    list: {
      app: {
        entries: ["inter", "systemUi", "sansSerif"],
        fontSize: 16,
        lineHeight: 24,
      },
      heading: {
        entries: ["montserrat", "systemUi", "sansSerif"],
        fontWeight: 700,
        fontSize: 28,
        lineHeight: 36,
      },
      action: {
        entries: ["inter", "systemUi", "sansSerif"],
        fontWeight: 600,
        fontSize: 14,
        lineHeight: 20,
      },
    },
    default: "app",
  },
};
```

### Набор шрифтов в компоненте

Зарегистрированный набор передаётся компоненту в параметре `font`:

```ts
text({ font: appFonts.stacks.list.heading }, "Заголовок");
```

Под разные роли в типографике удобно завести несколько наборов:

```ts
stack([
  text({ font: appFonts.stacks.list.heading }, "Профиль"),
  text({ font: appFonts.stacks.list.app }, "Основной текст страницы"),
  button({ font: appFonts.stacks.list.action }, [text("Сохранить")]),
]);
```

Здесь `heading` — крупный жирный заголовок, `app` — обычный текст, `action` — компактный шрифт для кнопок и других элементов управления.

Итого: `fonts` регистрирует доступные начертания и наборы, набор задаёт не только `font-family`, но и размер, вес и высоту строки, а компоненты ссылаются на конкретный `FontStackToken`.

## Цветовые токены

`colors.registry` — список токенов `ColorToken[]`, `colors.default` — глобальные роли для `html`. Токен в `registry` можно описать одним из двух способов.

### Одни цвета для всех тем

```ts
const selectBackgroundColorToken: ColorToken = {
  default: "#f5f7ff",
  hover: "#e8edff",
  active: "#d9e2ff",
  focus: "#d9e2ff",
};
```

Такой токен выглядит одинаково в светлой и тёмной теме.

### Разные цвета для светлой и тёмной темы

```ts
const accentColorToken: ColorToken = {
  light: {
    default: "#2563eb",
    hover: "#1d4ed8",
    active: "#1e40af",
    focus: "#1e40af",
  },
  dark: {
    default: "#60a5fa",
    hover: "#3b82f6",
    active: "#2563eb",
    focus: "#2563eb",
  },
};
```

### Плавная смена состояний

Поле `transition` задаёт длительность (в миллисекундах) и `TimingFunction` перехода между состояниями `default`, `hover`, `active` и `focus`. Без него цвета меняются мгновенно. `transition` указывается на верхнем уровне токена и действует одинаково для `light` и `dark`.

```ts
import { TimingFunction } from "@matreshka/client-bff-protocol/enums/timing-function";

// для всех состояний
transition: { duration: 300, timingFunction: TimingFunction.EaseInOut }

// только для hover
transition: { hover: { duration: 200, timingFunction: TimingFunction.EaseOut } }

// общее значение и переопределения: default, active, focus — 300 мс, hover — 150 мс
transition: { duration: 300, active: { duration: 100 }, hover: { duration: 150 } }
```

В токене это выглядит так:

```ts
const selectBackgroundColorToken: ColorToken = {
  default: "#f5f7ff",
  hover: "#e8edff",
  active: "#d9e2ff",
  transition: {
    duration: 300,
    timingFunction: TimingFunction.EaseInOut,
    hover: { duration: 150 },
  },
};
```

Если `timingFunction` не указан, клиент использует `ease`. Переход применяется у интерактивных компонентов (класс `.interactive`) при смене состояния.

### Маска с линейным градиентом

На верхнем уровне токена, рядом с `transition`, можно задать `mask`. Пока поддерживается только `ColorTokenMaskType.LinearGradient`. Клиент записывает маску в CSS-переменную `--{роль}-color-mask-image`. У `surface` с ролью `Background` она применяется как `mask-image` (и `-webkit-mask-image`).

Направление `direction` задаётся в градусах, как в CSS `linear-gradient(Ndeg, …)`. У каждой точки градиента есть `color` и необязательное `at` — позиция в процентах от 0 до 100. Если не указать ни `direction`, ни `at`, получится короткая запись вроде `linear-gradient(black, black, transparent)`.

```ts
import { ColorTokenMaskType } from "@matreshka/client-bff-protocol/enums/color-token-mask-type";

const frostedHeaderColorToken: ColorToken = {
  light: { default: "rgba(236, 238, 244, 0.72)" },
  dark: { default: "rgba(21, 21, 21, 0.72)" },
  mask: {
    type: ColorTokenMaskType.LinearGradient,
    direction: 180,
    stops: [
      { color: "black" },
      { color: "black", at: 70 },
      { color: "transparent", at: 100 },
    ],
  },
};
```

Результат: `--background-color-mask-image: linear-gradient(180deg, black, black 70%, transparent 100%)`.

Типичный случай — полупрозрачная размытая шапка. Для неё нужны `surface: true`, `colors` с ролью `Background` (токен с `mask`) и эффект `ComponentAnimationEffect.BackdropBlur` на самом `overlay()`, а не на вложенном `surface`. Иначе `backdrop-filter` размоет только содержимое оверлея, а не интерфейс под ним. Фон и фильтр находятся на одном элементе, поэтому маска плавно гасит к краю и цвет, и размытие. Подробнее — в разделе [Оверлеи](../2-concepts/overlays.md).

```ts
import { ColorRole } from "@matreshka/client-bff-protocol/enums/color-role";
import { overlay, OverlayAnchor } from "@matreshka/bff/components";
import { ComponentAnimationEffect, local } from "@matreshka/bff/core";

overlay({
  anchors: [OverlayAnchor.Top, OverlayAnchor.Start, OverlayAnchor.End],
  surface: true,
  colors: {
    [ColorRole.Background]: frostedHeaderColorToken,
  },
  onShow: local.animate({
    duration: 0,
    effects: {
      [ComponentAnimationEffect.BackdropBlur]: { 0: 0, 100: 16 },
    },
  }),
  component: /* раскладка и элементы управления без Background */,
});
```

### Регистрация палитры

```ts
export const clientSettings: ClientSettings = {
  appName: "Delta",
  fonts: appFonts,
  colors: {
    registry: [selectBackgroundColorToken, accentColorToken],
    default: {
      [ColorRole.Background]: selectBackgroundColorToken,
      [ColorRole.Text]: accentColorToken,
    },
  },
};
```

Клиент получает список токенов и роли по умолчанию и регистрирует их при рукопожатии.

### Токен в компоненте

Зарегистрированный токен назначается компоненту для нужной роли:

```ts
button(
  {
    colors: {
      [ColorRole.Background]: selectBackgroundColorToken,
    },
  },
  [text("Вернуться")],
);
```

То же самое в собственном компоненте, например в select:

```ts
new ExampleSelect({
  ref: this.context.ref("selectedStatus"),
  colors: {
    [ColorRole.Background]: selectBackgroundColorToken,
  },
  placeholder: "Выберите статус публикации",
  options: [],
});
```

Токен задаёт только цвет для роли, но не включает сам визуальный эффект. Например, цвет для `ColorRole.Border` не нарисует рамку: компонент должен сам рисовать её в своём состоянии, варианте или разметке, а токен определяет лишь её цвет.

Так сделано специально. `colors` удобно задать один раз на родителе как общую палитру, а вложенные кнопки, поля ввода и иконки возьмут из неё только те роли, которые используют:

```ts
stack(
  {
    colors: {
      [ColorRole.Background]: surfaceColorToken,
      [ColorRole.Text]: primaryTextColorToken,
      [ColorRole.Border]: subtleBorderColorToken,
      [ColorRole.Icon]: accentIconColorToken,
    },
  },
  [
    text("Настройки профиля"),
    new BorderedCard([text("Данные аккаунта")]),
    button([icon("edit"), text("Редактировать")]),
  ],
);
```

Здесь `text(...)` берёт роль текста, `icon(...)` — роль иконки, а `BorderedCard` — цвет рамки, потому что этот компонент сам рисует рамку.

Роли перечислены в `ColorRole`:

- `background`
- `text`
- `link`
- `icon`
- `placeholder`
- `border`
- `shadow`
- `backdrop`

### Что делает клиент с токеном

- Приводит короткую запись токена к виду с `light` и `dark`.
- Регистрирует CSS-переменные для нужной роли.
- Учитывает и `prefers-color-scheme`, и тему, выбранную принудительно через `data-color-scheme`.
- Если задан `transition`, записывает CSS-переменные длительности и функции перехода для состояний `default`, `hover`, `active` и `focus`.

Поэтому один и тот же токен правильно работает и в системной теме, и в явно выбранной светлой или тёмной.

## Частая ошибка

Если токен указан в компоненте или в `colors.default`, но его нет в `clientSettings.colors.registry`, клиент не сможет его зарегистрировать. Правило простое: все токены из `colors` компонентов и из `colors.default` добавляйте в `colors.registry`. О шрифтах и палитрах, которых нет в `ClientSettings`, клиент сам не узнает.

## Полный пример

```ts
import type { ClientSettings } from "@matreshka/bff/core";
import { ColorRole } from "@matreshka/client-bff-protocol/enums/color-role";
import { appFonts } from "./font-tokens";
import { selectBackgroundColorToken } from "./color-tokens/select-background";

export const clientSettings: ClientSettings = {
  appName: "Панель управления тестами",
  appShortName: "Delta",
  faviconUrl: {
    png: "https://example.com/favicon.png",
    svg: "https://example.com/favicon.svg",
  },
  pwaIconUrl: {
    png: "https://example.com/pwa.png",
    svg: "https://example.com/pwa.svg",
  },
  analytics: {
    yandex: {
      id: "12345678",
    },
  },
  fonts: appFonts,
  colors: {
    registry: [selectBackgroundColorToken],
    default: {
      [ColorRole.Background]: selectBackgroundColorToken,
    },
  },
};
```

Настройки клиента обычно продумывают в самом начале проекта: от них зависят название, иконки, аналитика, базовая типографика и палитра. Контекст хранит состояние конкретного экрана, а `ClientSettings` — настройки всего клиентского приложения.

## Дальше

- [Контексты](../2-concepts/context.md) — состояние экранов на сервере.
- [Первое приложение](../1-install/first-app.md) — минимальный набор настроек.
