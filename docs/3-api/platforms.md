# Платформы

`Platform` — серверный API для работы с клиентским приложением на конкретной платформе: в браузере, PWA, мини-приложении Telegram или MAX, на Android или iOS. Через платформу BFF может:

- переходить на другие страницы;
- перезагружать приложение;
- показывать диалоги (`Dialog`) и всплывающие окна (`Popover`);
- менять цветовую схему;
- включать режим конфиденциальности;
- открывать системные окна выбора даты, времени и цвета;
- управлять оверлеями на уровне платформы;
- запрашивать устройства, геолокацию, push-уведомления, «Поделиться» и другие возможности устройства.

Этот справочник открывают по конкретной задаче. Общий порядок работы с состоянием и событиями описан в разделе [Состояние и события](../2-concepts/README.md).

## Пример

```ts
import { currentClientPlatform } from "@matreshka/bff/platforms";
import { firstValueFrom } from "rxjs";

const { routeMatched } = await firstValueFrom(
  currentClientPlatform().navigate("/profile"),
);
```

## Как получить платформу

Платформу текущего клиента возвращает `currentClientPlatform()`:

```ts
const platform = currentClientPlatform();
```

Платформу конкретного клиента — `clientPlatform(client)`:

```ts
const platform = clientPlatform(client);
```

Все классы платформ и эти функции импортируются из `@matreshka/bff/platforms`.

## Дерево платформ

```text
Platform
├─ WebPlatform
│  ├─ BrowserPlatform
│  │  └─ PwaPlatform
│  ├─ TelegramMiniAppPlatform
│  └─ MaxMiniAppPlatform
└─ MobilePlatform
   ├─ AndroidPlatform
   └─ IosPlatform
```

Методы наследуются по дереву:

- методы `Platform` есть у всех платформ;
- методы веб-ветки — у веб-платформ;
- методы `MobilePlatform` — у мобильных платформ;
- методы конкретного класса — только у него и его наследников.

## Проверка конкретной платформы

Если код зависит от платформы, проверяйте её через `instanceof`:

```ts
const platform = currentClientPlatform();

if (platform instanceof BrowserPlatform) {
  platform.openFile(url);
}
```

```ts
const platform = currentClientPlatform();

if (platform instanceof MobilePlatform) {
  const scanSubscription = platform
    .requestBLEScan({})
    .subscribe((device) => console.log(device));
  // scanSubscription.unsubscribe(); — остановить сканирование
}
```

Так удобно разделять общую логику и ту, что зависит от платформы.

## Методы платформы возвращают `Observable`

Все методы платформы на BFF возвращают `Observable`. Исключения — синхронные `getOverlays()` и `getTools()`: они просто возвращают то, что хранится на сервере.

`Observable` возвращается даже там, где у действия нет видимого результата (режим конфиденциальности, смена темы, `share`, скачивание файла). Причины две:

- важен момент завершения: можно убрать индикатор загрузки, перейти к следующему шагу, записать метрику;
- BFF узнаёт об ошибке на клиенте — отказе в разрешении, сбое API, отмене диалога — и не остаётся в неведении.

Команда уходит на клиент сразу при вызове метода. Подписываться нужно, только если серверному коду важно дождаться результата. Без подписки действие на клиенте всё равно выполнится. Если клиент не ответит, `Observable` не завершится, пока клиент не будет уничтожен.

Порядок запросов и ответов описан в архитектурном разделе [Команды платформы](../architecture/platform-actions.md). У `reload()` завершение устроено иначе — см. ниже.

### Что считается завершением

Подтверждение от клиента и завершение `Observable` на BFF означают разное для разных методов. «Успех» — это момент, когда клиент дошёл до оговорённой точки сценария, а не непременно момент, когда пользователь закончил работу с интерфейсом или системой.

| Действие                                      | Когда считается успешным                                                                                                                                                      |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Геолокация, контакт, WebAuthn, push           | Клиент получил данные или ключ и отправил сообщение об успехе                                                                                                                 |
| `showDialog`, `showPopover`                   | Компонент появился на клиенте. Закрытие пользователем здесь ни при чём                                                                                                        |
| Системные окна выбора (дата, время, цвет)     | Окно выбора открылось. Выбранное значение попадает в контекст отдельно                                                                                                        |
| Скачивание файла (`downloadFile`, CSV и т. п.) | Клиент запустил скачивание: например, браузер принял запрос через `<a download>` или blob URL. Когда файл действительно записан на диск, не отслеживается — это ограничение платформ |
| `share`                                       | Открылось системное окно «Поделиться» или ссылка передана дальше — зависит от платформы                                                                                       |
| Режим конфиденциальности, тема, оверлеи       | Изменение применено на клиенте                                                                                                                                                |
| `navigate()` внутри приложения                | Отдельного подтверждения от клиента нет. Ожидается смена `route.visitedAt` и подтверждение получения `AppPageMessage`, результат — `{ routeMatched }`                         |
| `navigate()` на внешний адрес                 | Сразу `{ routeMatched: false }` после отправки команды                                                                                                                       |
| `back()` внутри приложения                    | Отдельного подтверждения нет. Ожидается смена `route.visitedAt` и подтверждение получения `AppPageMessage` — как у `navigate`, но без проверки пути                           |
| `reload()`                                    | Клиент не подтверждает. BFF ждёт `Client.reconnect$` — переподключения WebSocket с тем же токеном в течение льготного периода. Это лишь признак того, что страница перезагрузилась |

Прежде чем строить логику «после скачивания» и подобную, сверьтесь с описанием конкретного метода ниже и с его реализацией на клиенте.

### Как дождаться завершения

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(platform.downloadFile(url, "report.pdf"));
// скачивание на клиенте запущено, но не непременно завершено
```

### Как обработать ошибку

Ошибка с клиента приходит в `Observable` как `Error` с текстом из `ErrorMessage`.

Через `firstValueFrom` и `try/catch`:

```ts
try {
  await firstValueFrom(platform.getGeolocation());
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
}
```

Через `subscribe`:

```ts
platform.requestContact().subscribe({
  next: (data) => console.log(data),
  error: (error) => console.error(error.message),
});
```

Если у действия нет результата, после успеха `Observable` один раз выдаёт `undefined` и завершается.

## Методы `Platform`

Эти методы есть у всех платформ.

### `navigate(path: string)`

Переводит клиент на другой маршрут. Возвращает `Observable<NavigateResult>`, где `NavigateResult` — `{ routeMatched: boolean }`.

При переходе внутри приложения `Observable` завершается, когда:

1. клиент сообщил новый `route.visitedAt`, то есть переход произошёл;
2. BFF отправил `AppPageMessage` для этого маршрута, и клиент подтвердил получение (`message-received`);
3. в результат попадает `routeMatched` — совпал ли фактический путь и query-параметры с шаблоном из аргумента `path`. Обычные сегменты и query сравниваются точно, а `@{context.path}` и `{param}` совпадают с любым значением сегмента; значения контекста BFF при этом не подставляет.

Если guard перенаправил на другой адрес, это не ошибка, а `{ routeMatched: false }`. Ошибкой `Observable` завершается в основном тогда, когда клиент уничтожен (`Client.destroy$`) раньше, чем переход закончился. Тайм-аута нет: BFF ждёт доставки страницы (с повторами через надёжную доставку) или конца сессии клиента.

Для внешнего адреса (`https://…`) команда отправляется на клиент, а `Observable` сразу завершается с `{ routeMatched: false }`.

```ts
import { firstValueFrom } from "rxjs";

const { routeMatched } = await firstValueFrom(
  currentClientPlatform().navigate("/profile"),
);
if (!routeMatched) {
  // например, guard перенаправил на /login
}
```

Используйте этот метод, когда решение о переходе принимает BFF.

### `back()`

Возвращает на предыдущую страницу в истории навигации клиента. Возвращает `Observable<void>`.

Внутри приложения завершается так же, как `navigate`, но без `routeMatched`: сначала новый `route.visitedAt`, затем подтверждение получения `AppPageMessage`. Отдельного подтверждения от клиента нет. Тайм-аута нет, ошибка — в основном при `Client.destroy$` до завершения.

Если «назад» уводит за пределы приложения и ни маршрут, ни страница не меняются, `Observable` не завершится, пока клиент жив. Это та же ситуация, что и у `navigate`, после которого страница так и не пришла.

```ts
await firstValueFrom(currentClientPlatform().back());
```

### `reload()`

Перезагружает клиентское приложение (`location.reload()`). Возвращает `Observable<void>`, который завершается по особым правилам:

1. BFF отправляет `AppReloadMessage`. Подтверждения от клиента нет: при перезагрузке весь JavaScript на странице уничтожается.
2. `Observable` завершается при первом `client.reconnect$` после отправки — когда клиент переподключил WebSocket с тем же токеном в течение льготного периода.

```ts
await firstValueFrom(currentClientPlatform().reload());
// сессия на BFF жива, соединение восстановлено, а клиент заново загрузился
```

Это лишь признак того, что перезагрузка, скорее всего, прошла и страница поднялась снова, а не строгое подтверждение. Если льготный период истёк или переподключения не было, `Observable` завершится ошибкой при `Client.destroy()`.

| Метод               | Что происходит с приложением              | WebSocket                                                  |
| ------------------- | ----------------------------------------- | ---------------------------------------------------------- |
| `navigate`, `back`  | Обычно переход без полной перезагрузки    | Остаётся открытым                                          |
| `reload`            | Полная перезагрузка документа             | Закрывается и открывается заново, срабатывает `reconnect$` |

Подробнее о переподключении и льготном периоде — в разделе [Эксплуатация](../architecture/operations.md).

### `enablePrivacyMode()`

Включает режим конфиденциальности. Возвращает `Observable<void>`.

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(currentClientPlatform().enablePrivacyMode());
```

Метод один для всех, но результат зависит от платформы:

- в вебе может включаться размытие экрана при потере фокуса;
- на мобильных устройствах может использоваться системная защита экрана;
- конкретный эффект определяет реализация клиента.

### `disablePrivacyMode()`

Выключает режим конфиденциальности. Возвращает `Observable<void>`. Обычно вызывается в паре с `enablePrivacyMode()`.

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(currentClientPlatform().disablePrivacyMode());
```

### `setColorSchemeLight()`, `setColorSchemeDark()`, `setColorSchemeSystem()`

Переключают тему клиента на светлую, тёмную или системную. Каждый метод возвращает `Observable<void>`.

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(currentClientPlatform().setColorSchemeDark());
```

### `showDialog(dialog: Dialog)`

Показывает `Dialog`. Возвращает `Observable<void>`, который завершается, когда диалог появился на клиенте.

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(currentClientPlatform().showDialog(dialog));
```

Подходит, когда нужен самостоятельный слой поверх страницы, не привязанный к какому-либо компоненту.

### `showPopover(source, popover)`, `showPopover({ anchor, source }, popover)`

Показывает `Popover` на клиенте.

```ts
import { firstValueFrom } from "rxjs";

// источник и якорь — один и тот же экземпляр (обычно в onClick)
await firstValueFrom(currentClientPlatform().showPopover(instance, popover));

// источник — кнопка, а показать нужно рядом с другим элементом, например шапкой
await firstValueFrom(
  currentClientPlatform().showPopover(
    { source: buttonInstance, anchor: headerInstance },
    popover,
  ),
);
```

Типы на BFF: `PopoverShowComponent` — экземпляр или компонент, `PopoverShowPlacement` — `{ anchor, source }`.

| Поле     | Зачем                                                                                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `source` | Откуда открыли всплывающее окно, обычно кнопка в `onClick`. Браузер связывает окно с этим элементом для навигации с клавиатуры.                                             |
| `anchor` | Рядом с чем показывать окно. Если передан один экземпляр, якорь совпадает с `source`. Отдельный якорь нужен, когда нажимают на одно, а показать надо рядом с другим. |

В сообщении `show-popover` клиенту всегда передаются `source` и `popover`, а `anchor` — только при вызове с `{ anchor, source }`. Положение окна относительно якоря задаёт свойство `positionArea` у `Popover`.

### `showDatePicker(anchor, ref: ContextRefOfValue<string | undefined>)`

Открывает системное окно выбора даты и записывает результат в поле контекста по ссылке `ref` (строковое поле).

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(
  currentClientPlatform().showDatePicker(
    instance,
    this.context.ref("birthday"),
  ),
);
```

### `showColorPicker(anchor, ref: ContextRefOfValue<string | undefined>)`

Открывает системное окно выбора цвета. Возвращает `Observable<void>`, который завершается, когда окно открылось на клиенте.

```ts
await firstValueFrom(
  currentClientPlatform().showColorPicker(instance, this.context.ref("color")),
);
```

### `showTimePicker(anchor, ref: ContextRefOfValue<string | undefined>)`

Открывает системное окно выбора времени.

```ts
await firstValueFrom(
  currentClientPlatform().showTimePicker(instance, this.context.ref("time")),
);
```

### `showDateTimePicker(anchor, ref: ContextRefOfValue<string | undefined>)`

Открывает системное окно выбора даты и времени.

```ts
await firstValueFrom(
  currentClientPlatform().showDateTimePicker(
    instance,
    this.context.ref("meetingAt"),
  ),
);
```

### `setOverlays(overlays)`

Задаёт оверлеи на уровне платформы.

```ts
await firstValueFrom(
  currentClientPlatform().setOverlays([
    overlay({
      anchors: [OverlayAnchor.Bottom, OverlayAnchor.Center],
      component: floatingActionComponent,
    }),
  ]),
);
```

Подходит, когда оверлей должен существовать на уровне всего приложения, а не отдельной страницы или контейнера.

### `getOverlays()`

Синхронно возвращает текущие оверлеи платформы. Обычно нужен серверной логике, которая ими управляет.

```ts
const overlays = currentClientPlatform().getOverlays();
```

### `setTools(tools)`

Задаёт глобальные инструменты WebMCP. Новый список заменяет предыдущий и сохраняется при смене страницы. Пустой массив убирает все глобальные инструменты. Инструменты страниц и других точек входа не затрагиваются. Функция `execute` выполняется на BFF.

```ts
await firstValueFrom(
  currentClientPlatform().setTools([
    webMcpTool({
      name: "get_location",
      description: "Запрашивает геолокацию устройства и возвращает координаты",
      execute: async () => "55,37",
    }),
  ]),
);
```

Подробнее — в разделе [WebMCP](webmcp.md).

### `getTools()`

Синхронно возвращает текущие глобальные инструменты WebMCP.

```ts
const tools = currentClientPlatform().getTools();
```

### `enumerateDevices()`

Запрашивает у клиента список доступных медиаустройств.

```ts
import { firstValueFrom } from "rxjs";

const devices = await firstValueFrom(
  currentClientPlatform().enumerateDevices(),
);
console.log(devices);
```

Возвращает экземпляры классов:

- `AudioInputDevice`;
- `VideoInputDevice`;
- `AudioOutputDevice`.

Пригодится для выбора микрофона или камеры и для переключения между камерами (`videoinput`).

Кроме того, у `Platform` есть методы для аудио, видео и записи: `createAudio`, `createVideo`, `getUserMedia`, `getDisplayMedia`, `createRecording`. Они описаны ниже, в разделах [Аудио и видео](#аудио-и-видео) и [Захват и запись медиа](#захват-и-запись-медиа).

## Веб-платформы

К веб-ветке относятся:

- `BrowserPlatform`;
- `PwaPlatform`;
- `TelegramMiniAppPlatform`;
- `MaxMiniAppPlatform`.

Общий класс `WebPlatform` почти не добавляет методов и служит общей категорией.

## Методы `BrowserPlatform`

`BrowserPlatform` — обычный клиент в браузере.

### `getGeolocation()`

Запрашивает геолокацию.

```ts
import { firstValueFrom } from "rxjs";

if (platform instanceof BrowserPlatform) {
  const { latitude, longitude } = await firstValueFrom(
    platform.getGeolocation(),
  );
  console.log(latitude, longitude);
}
```

### `addEventToCalendar(data)`

Создаёт событие в календаре.

| Поле          | Тип                         | Описание               |
| ------------- | --------------------------- | ---------------------- |
| `start`       | `string \| EpochTimeStamp`  | Начало                 |
| `end`         | `string \| EpochTimeStamp`  | Можно не указывать. Конец   |
| `summary`     | `string`                    | Заголовок              |
| `location`    | `string`                    | Можно не указывать. Место   |
| `description` | `string`                    | Можно не указывать. Описание |

```ts
await firstValueFrom(
  platform.addEventToCalendar({
    start: Date.now(),
    summary: "Встреча",
  }),
);
```

### `downloadCsvContent(filename, content)`

Скачивает CSV, собранный на BFF. `content` — двумерный массив строк. Если в `filename` нет расширения, добавляется `.csv`.

```ts
await firstValueFrom(
  platform.downloadCsvContent("report", [
    ["Name", "Value"],
    ["Alice", "42"],
  ]),
);
```

### `downloadFile(url, filename)`

Скачивает файл по адресу (в браузере и PWA).

```ts
await firstValueFrom(platform.downloadFile(fileUrl, "report.pdf"));
```

### `openFile(url)`

Открывает файл во встроенном просмотрщике браузера.

```ts
await firstValueFrom(platform.openFile(fileUrl));
```

### `share(data)`

Открывает системное окно «Поделиться» (Web Share API) в браузере и PWA.

```ts
await firstValueFrom(
  platform.share({
    title: "Delta",
    text: "Посмотри это",
    url: "https://example.com",
  }),
);
```

### `registerPushNotifications(publicKey)`

Запрашивает разрешение на push-уведомления и возвращает подписку браузера.

```ts
import { firstValueFrom } from "rxjs";

const subscription = await firstValueFrom(
  platform.registerPushNotifications("VAPID_PUBLIC_KEY"),
);
console.log(subscription.endpoint);
```

### `createWebAuthnCredential(optionsJSON)`, `getWebAuthnCredential(optionsJSON)`

Вход по passkey (WebAuthn) работает только в браузере и PWA (`BrowserPlatform`, `PwaPlatform`). На мобильных платформах (Capacitor) пока не поддерживается: на BFF эти методы есть только у `BrowserPlatform`, и на клиенте обработчик тоже только в браузерной платформе.

Порядок действий на BFF:

1. Сгенерируйте `optionsJSON` на сервере функциями из `@matreshka/bff/webauthn` и сохраните challenge — в сессии, Redis или базе данных.
2. Вызовите метод платформы. Клиент покажет системный диалог (Face ID, Windows Hello и т. п.) и вернёт `credentialJSON`.
3. Проверьте ответ на BFF тем же пакетом. Считайте пользователя зарегистрированным или вошедшим только после `verified: true`.

Требования к окружению:

| Условие                               | Зачем                                                                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| HTTPS (безопасный контекст)           | Без него браузер или WebView не вызывает WebAuthn                                                          |
| `rpID` — регистрируемый домен         | Должен совпадать с доменом страницы, без порта: для `https://app.example.com` обычно `example.com`         |
| `expectedOrigin` при проверке         | Полный origin клиента, например `https://app.example.com`. Не путайте его с `rpID`                         |

#### Как выбрать `rpID`

`rpID` — домен сайта, к которому браузер привязывает passkey. Это не адрес целиком: без `https://`, без пути и без порта.

Возьмите адрес, по которому открыт клиент matreshka, и оставьте только имя хоста. Если это поддомен, для WebAuthn часто берут регистрируемый домен: тогда один `rpID` подходит и для `app.example.com`, и для `www.example.com` — это `example.com`. Если приложение работает только на одном хосте и passkeys нужно изолировать, укажите точное имя хоста.

| Адрес клиента                                   | `rpID`                                                                 | `expectedOrigin` при проверке |
| ----------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------- |
| `https://localhost:4200` (локальная разработка) | `localhost`                                                            | `https://localhost:4200`      |
| `https://127.0.0.1:4200`                        | `127.0.0.1` (для WebAuthn это не то же самое, что `localhost`)         | `https://127.0.0.1:4200`      |
| `https://app.example.com`                       | `example.com` или `app.example.com`                                    | `https://app.example.com`     |
| `https://example.com`                           | `example.com`                                                          | `https://example.com`         |
| `https://my-app.vercel.app`                     | `my-app.vercel.app` (полное имя хоста; общий `vercel.app` указать нельзя) | `https://my-app.vercel.app`   |

На практике:

1. Откройте консоль DevTools и выполните `location.origin` — это значение для `expectedOrigin`.
2. В `rpID` укажите `location.hostname` или регистрируемый домен production-сайта, если passkeys должны работать на нескольких поддоменах.
3. Используйте один и тот же `rpID` (`expectedRPID`) в `generateRegistrationOptions`, `generateAuthenticationOptions`, `verifyRegistrationResponse` и `verifyAuthenticationResponse`. `expectedOrigin` должен совпадать с origin, с которого на самом деле пришёл запрос.

Частые ошибки:

- `rpID: "https://example.com"` — так нельзя, нужен только домен: `example.com`.
- `rpID: "example.com"`, а клиент открыт на `https://other.com` — проверка не пройдёт.
- Регистрация на `localhost`, а вход на `127.0.0.1` — это разные `rpID`, passkey не найдётся.

`rpName` — название для человека в диалоге («Мой банк»), на криптографию оно не влияет. `rpID` — технический идентификатор, после того как пользователи создали passkeys, менять его нельзя.

Методы платформы matreshka не подставляют `expectedOrigin` и `rpID` сами — их задаёт код приложения.

#### Параметры `createWebAuthnCredential` и `getWebAuthnCredential`

| Параметр      | Описание                                                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `optionsJSON` | Объект из `generateRegistrationOptions` или `generateAuthenticationOptions`. Передаётся клиенту как есть, внутри — одноразовый challenge.     |

Оба метода возвращают `Observable` с `credentialJSON` или ошибкой — `Error` с текстом от клиента. Процедура на клиенте начинается сразу при вызове; результат получайте через `firstValueFrom` или `subscribe`.

#### Регистрация passkey

```ts
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  type StoredWebAuthnCredential,
} from "@matreshka/bff/webauthn";
import { BrowserPlatform, currentClientPlatform } from "@matreshka/bff/platforms";
import { firstValueFrom } from "rxjs";

const platform = currentClientPlatform();
const rpID = "example.com";
const expectedOrigin = "https://app.example.com";

if (!(platform instanceof BrowserPlatform)) {
  return;
}

const optionsJSON = await generateRegistrationOptions({
  rpName: "My App",
  rpID,
  userName: "user@example.com",
  userID: new Uint8Array([1, 2, 3, 4]),
  userDisplayName: "Иван Иванов",
  attestationType: "none",
  authenticatorSelection: {
    residentKey: "preferred",
    userVerification: "preferred",
  },
});

// Сохраните challenge до проверки, привязав его к userId или sessionId.
await savePendingChallenge(userId, optionsJSON.challenge);

try {
  const credentialJSON = await firstValueFrom(
    platform.createWebAuthnCredential(optionsJSON),
  );

  const expectedChallenge = await loadPendingChallenge(userId);
  if (!expectedChallenge) return;

  const verification = await verifyRegistrationResponse({
    response: credentialJSON,
    expectedChallenge,
    expectedOrigin,
    expectedRPID: rpID,
    requireUserVerification: true,
  });

  if (!verification.verified || !verification.registrationInfo) {
    return;
  }

  const { credential, credentialDeviceType, credentialBackedUp } =
    verification.registrationInfo;

  const stored: StoredWebAuthnCredential = {
    credentialID: credential.id,
    credentialPublicKey: credential.publicKey,
    counter: credential.counter,
    credentialDeviceType,
    credentialBackedUp,
    transports: credential.transports,
    webauthnUserID: credential.webauthnUserID,
  };
  await saveCredential(userId, stored);
  await clearPendingChallenge(userId);
} catch (error) {
  // пользователь отменил, WebAuthn недоступен и т. п.
}
```

Параметры `generateRegistrationOptions`:

| Параметр                                  | Нужен | Описание                                                                                                                                                    |
| ----------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rpName`                                  | Да    | Понятное человеку название сайта или приложения в диалоге («My App»).                                                                                       |
| `rpID`                                    | Да    | Идентификатор сайта (relying party) — домен без схемы и порта. Ключ привязывается к нему, при входе `expectedRPID` должен совпадать.                       |
| `userName`                                | Да    | Логин для отображения, часто email. Не секрет и не заменяет проверку на сервере.                                                                            |
| `userID`                                  | Да    | Постоянный байтовый идентификатор пользователя в вашей системе (не email). Для одного аккаунта не меняется, длина обычно до 64 байт.                        |
| `userDisplayName`                         | Нет   | Имя пользователя в диалоге («Иван Иванов»).                                                                                                                 |
| `attestationType`                         | Нет   | `"none"` — без аттестации, обычный вариант для passkeys в вебе. Другие значения нужны, если надо проверять модель устройства-аутентификатора.              |
| `authenticatorSelection.residentKey`      | Нет   | `"preferred"` или `"required"` — ключ, который устройство может найти само (passkey в менеджере паролей). `"discouraged"` — только аппаратный ключ без привязки к аккаунту на устройстве. |
| `authenticatorSelection.userVerification` | Нет   | `"preferred"` или `"required"` — биометрия или PIN на устройстве. `"discouraged"` — без проверки пользователя, для passkeys используется редко.             |

Поля возвращаемого `optionsJSON`, важные для приложения:

| Поле                                | Описание                                                                                                              |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `challenge`                         | Одноразовая случайная строка (base64url). Её нужно сохранить на сервере и передать в `expectedChallenge` при проверке. |
| `rp`, `user`, `pubKeyCredParams`, … | Уходят клиенту внутри `optionsJSON`. Менять их вручную после генерации не нужно.                                     |

Параметры `verifyRegistrationResponse`:

| Параметр                  | Описание                                                                                        |
| ------------------------- | ----------------------------------------------------------------------------------------------- |
| `response`                | `credentialJSON`, который вернул метод платформы.                                               |
| `expectedChallenge`       | Сохранённый `optionsJSON.challenge` с шага регистрации, а не значение из ответа клиента.        |
| `expectedOrigin`          | Origin, с которого открыт клиент matreshka (`https://…`).                                       |
| `expectedRPID`            | Тот же `rpID`, что при генерации параметров.                                                    |
| `requireUserVerification` | `true` — отклонять ответ без проверки пользователя. Для passkeys рекомендуется.                 |

Что сохранить в базе данных из `verification.registrationInfo` (тип `StoredWebAuthnCredential`):

| Поле                   | Описание                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `credentialID`         | Идентификатор ключа для последующего входа (`allowCredentials`).                          |
| `credentialPublicKey`  | Публичный ключ для проверки подписи при входе.                                            |
| `counter`              | Счётчик использований аутентификатора. Обновляйте после каждого успешного входа.         |
| `credentialDeviceType` | `"singleDevice"` или `"multiDevice"` (синхронизируемый passkey).                          |
| `credentialBackedUp`   | Синхронизирован ли ключ в облако (iCloud, Google и т. п.).                                |
| `transports`           | Подсказки о способе связи (`internal`, `hybrid`, …). Можно не указывать, улучшает удобство.    |
| `webauthnUserID`       | Ваш `userID` в том виде, в котором его вернул аутентификатор.                             |

#### Вход по passkey

```ts
import {
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@matreshka/bff/webauthn";
import { firstValueFrom } from "rxjs";

const rpID = "example.com";
const expectedOrigin = "https://app.example.com";

const stored = await loadCredentialByUserId(userId);

const authOptionsJSON = await generateAuthenticationOptions({
  rpID,
  allowCredentials: [
    {
      id: stored.credentialID,
      transports: stored.transports,
    },
  ],
  userVerification: "preferred",
});

await savePendingChallenge(userId, authOptionsJSON.challenge);

try {
  const credentialJSON = await firstValueFrom(
    platform.getWebAuthnCredential(authOptionsJSON),
  );

  const expectedChallenge = await loadPendingChallenge(userId);

  const verification = await verifyAuthenticationResponse({
    response: credentialJSON,
    expectedChallenge,
    expectedOrigin,
    expectedRPID: rpID,
    credential: {
      id: stored.credentialID,
      publicKey: stored.credentialPublicKey,
      counter: stored.counter,
      transports: stored.transports,
    },
  });

  if (verification.verified) {
    await updateCredentialCounter(
      userId,
      verification.authenticationInfo.newCounter,
    );
    await clearPendingChallenge(userId);
    // создать сессию приложения
  }
} catch (error) {
  // отмена или ошибка на клиенте
}
```

Параметры `generateAuthenticationOptions`:

| Параметр                        | Описание                                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `rpID`                          | Домен сайта — тот же, что при регистрации.                                                                                |
| `allowCredentials`              | Известные ключи пользователя. Если список пустой или не передан, устройство само предложит подходящие passkeys.           |
| `allowCredentials[].id`         | `credentialID` из базы данных.                                                                                            |
| `allowCredentials[].transports` | Можно не указывать. Помогает быстрее выбрать аутентификатор.                                                                   |
| `userVerification`              | Как при регистрации: `"preferred"` или `"required"`.                                                                      |

Поле `credential` в `verifyAuthenticationResponse` (данные из вашей базы):

| Поле         | Описание                                                                                                             |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| `id`         | Идентификатор ключа — тот же, что при регистрации.                                                                   |
| `publicKey`  | Публичный ключ из `StoredWebAuthnCredential`.                                                                        |
| `counter`    | Последнее известное значение счётчика. После проверки обновите его на `authenticationInfo.newCounter` — это защита от повторного использования ответа. |
| `transports` | Можно не указывать, как при регистрации.                                                                                  |

Для `expectedChallenge`, `expectedOrigin` и `expectedRPID` действуют те же правила, что при регистрации.

#### Вход без `allowCredentials`

Если при регистрации был указан `residentKey: "preferred"` или `"required"`, можно не передавать список ключей:

```ts
const authOptionsJSON = await generateAuthenticationOptions({
  rpID: "example.com",
  userVerification: "preferred",
});
```

Браузер сам предложит подходящие для `rpID` passkeys. При проверке всё равно найдите запись в базе по `credential.id` из ответа и передайте её в `credential`, чтобы проверить подпись.

## `PwaPlatform`

`PwaPlatform` наследуется от `BrowserPlatform`. У него есть все методы `BrowserPlatform`, и для BFF он выглядит как браузерная платформа. Различается только среда, в которой работает клиент, а не набор серверных методов.

## Методы `TelegramMiniAppPlatform`

`TelegramMiniAppPlatform` наследуется от `WebPlatform` и добавляет методы мини-приложений Telegram.

### `downloadFile(url, filename)`

Скачивает файл средствами Telegram Mini App.

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(platform.downloadFile(fileUrl, "invoice.pdf"));
```

### `share(data)`

Делится ссылкой или текстом средствами Telegram Mini App.

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(
  platform.share({
    url: "https://example.com",
    text: "Ссылка",
  }),
);
```

### `initData(botToken)`

Проверяет и разбирает `initData`, которые прислал Telegram. Метод синхронный и выполняется на сервере — так BFF получает проверенные данные запуска мини-приложения.

```ts
const initData = platform.initData(process.env.TELEGRAM_BOT_TOKEN!);
```

### `getGeolocation()`

Запрашивает геолокацию внутри Telegram Mini App. Возвращает `Observable` с расширенными данными: точностью, высотой и т. д.

```ts
import { firstValueFrom } from "rxjs";

const position = await firstValueFrom(platform.getGeolocation());
console.log(position.latitude);
```

### `requestContact()`

Запрашивает контакт пользователя. Если пользователь закрыл диалог, `Observable` завершается ошибкой.

```ts
import { firstValueFrom } from "rxjs";

try {
  const data = await firstValueFrom(platform.requestContact());
  console.log(data.phone_number);
} catch {
  console.log("Пользователь отменил запрос");
}
```

## Методы `MaxMiniAppPlatform`

`MaxMiniAppPlatform` похож на Telegram Mini App, но использует API мессенджера MAX.

### `requestContact()`

Запрашивает контакт пользователя.

```ts
import { firstValueFrom } from "rxjs";

const data = await firstValueFrom(platform.requestContact());
console.log(data.phone);
```

### `initData(botToken)`

Проверяет и разбирает `initData`, которые прислал MAX.

```ts
const initData = platform.initData(process.env.MAX_BOT_TOKEN!);
```

## Мобильные платформы

К мобильной ветке относятся `AndroidPlatform` и `IosPlatform`. Обе наследуются от `MobilePlatform`, поэтому набор методов на BFF у них одинаковый.

## Методы `MobilePlatform`

### `addEventToCalendar(data)`

Добавляет событие в системный календарь устройства. Поля `data` те же, что у [`BrowserPlatform.addEventToCalendar`](#addeventtocalendardata).

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(
  platform.addEventToCalendar({
    start: Date.now(),
    summary: "Звонок",
  }),
);
```

### `downloadCsvContent(filename, content)`

Сохраняет CSV на устройство.

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(platform.downloadCsvContent("report", [["A", "B"]]));
```

### `downloadFile(url, filename)`

Скачивает файл на устройство.

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(platform.downloadFile(fileUrl, "document.pdf"));
```

### `share(data)`

Открывает системное окно «Поделиться».

```ts
import { firstValueFrom } from "rxjs";

await firstValueFrom(
  platform.share({
    text: "Поделиться",
    url: "https://example.com",
  }),
);
```

### `getGeolocation()`

Запрашивает геолокацию на устройстве.

```ts
import { firstValueFrom } from "rxjs";

const { latitude, longitude } = await firstValueFrom(platform.getGeolocation());
```

### `registerPushNotifications()`

Запрашивает токен push-уведомлений.

```ts
import { firstValueFrom } from "rxjs";

const token = await firstValueFrom(platform.registerPushNotifications());
console.log(token.value);
```

### `requestBLEScan(config)`

Запускает поиск устройств Bluetooth Low Energy (BLE). Как и остальные методы платформы, команда уходит на клиент сразу при вызове. Возвращает `Observable` с найденными устройствами. Когда у него не остаётся подписчиков, клиенту отправляется команда остановки. Если подписчиков не было вовсе, поиск идёт до ошибки или до `destroy$` клиента.

Ненеобходимые поля `config`: `services` (список `number | string`), `name`, `namePrefix`.

```ts
const scan$ = platform.requestBLEScan({});
const subscription = scan$.subscribe((result) => {
  console.log(result.device.deviceId);
});

subscription.unsubscribe();
```

### `connectToBLEDevice(deviceId)`

Подключается к BLE-устройству и возвращает `Observable<BLEDevice>`.

```ts
platform.connectToBLEDevice(deviceId).subscribe({
  next: (device) => {
    /* устройство подключено */
  },
  error: (err) => {
    /* ошибка подключения */
  },
});
```

Внутри это то же самое, что `new BLEDevice(deviceId, client).connect()` на BFF, но в коде приложения используйте только `connectToBLEDevice`.

## `BLEDevice`

После успешного `connectToBLEDevice` доступен объект с методами:

| Метод                                 | Возвращает                        |
| ------------------------------------- | --------------------------------- |
| `disconnect()`                        | `Observable<void>`                |
| `read(serviceId, characteristicId)`   | `Observable<number>`              |
| `getServices()`                       | `Observable<MobileBleService[]>`  |
| `discoverServices()`                  | `Observable<MobileBleService[]>`  |

Событие `disconnect$` срабатывает при неожиданном разрыве связи на клиенте (обработчик Capacitor BLE). Не путайте его с явным вызовом `disconnect()`.

```ts
platform.connectToBLEDevice(deviceId).subscribe((device) => {
  device.disconnect$.subscribe(() => {
    console.log("Связь потеряна");
  });
});
```

## `AndroidPlatform` и `IosPlatform`

На BFF `AndroidPlatform` и `IosPlatform` не добавляют методов к `MobilePlatform`. Различать их нужно для проверки через `instanceof`, а поведение на клиенте может отличаться, но набор серверных вызовов у них одинаковый.

## Аудио и видео

Методы `createAudio` и `createVideo` есть у `Platform`. Оба возвращают `Observable` с объектом плеера.

У `Audio` и `Video` общие методы: `play`, `pause`, `load`, `seek`, `setSrc`, `setVolume`, `setMuted`, `setPlaybackRate`, `setLoop`, `setPreload`, `destroy`. Каждый возвращает `Observable<void>`. У `Video` есть ещё `requestPictureInPicture` и `exitPictureInPicture`. Если браузер не дал начать воспроизведение, `Observable` завершается ошибкой.

| Параметр       | Описание                                          |
| -------------- | ------------------------------------------------- |
| `src`          | Адрес файла                                       |
| `volume`       | Громкость                                         |
| `muted`        | Без звука                                         |
| `loop`         | Повторять                                         |
| `playbackRate` | Скорость воспроизведения                          |
| `autoplay`     | Начинать воспроизведение сразу                    |
| `preload`      | Режим предзагрузки, `MediaPreload`                |
| `crossOrigin`  | Режим CORS, `MediaCrossOrigin`                    |

События задаются так же, как у компонентов: одно действие или массив локальных и серверных действий.

```ts
import { MediaPreload } from "@matreshka/bff/platforms";

platform
  .createAudio({
    src: "https://example.com/track.mp3",
    preload: MediaPreload.Metadata,
    onPlay: this.context.local.set({ playing: true }),
    onEnded: () => this.playlist.next(),
  })
  .subscribe((audio) => {
    audio.play();
  });
```

`destroy()` останавливает воспроизведение. Локальная команда контекста в обработчике привязывает клиента к этому контексту — так же, как у компонента.

## Захват и запись медиа

Методы `getUserMedia`, `getDisplayMedia` и `createRecording` есть у `Platform`.

### `getUserMedia`, `getDisplayMedia`

Запрашивают `MediaStream` на клиенте через `navigator.mediaDevices.getUserMedia` и `getDisplayMedia`. Параметры повторяют по структуре типы Web API: `audio`, `video`, `deviceId`, `facingMode` и т. д. `Observable` выдаёт `MediaStreamRef`: сам поток живёт на клиенте, а у ссылки есть `id`, `tracks` (описание дорожек) и `stop()`.

```ts
import { AudioInputDevice } from "@matreshka/bff/platforms";
import { firstValueFrom } from "rxjs";

// микрофон по умолчанию
const mic = await firstValueFrom(platform.getUserMedia({ audio: true }));

// конкретное устройство из enumerateDevices
const devices = await firstValueFrom(platform.enumerateDevices());
const chosen = devices.find((d) => d instanceof AudioInputDevice)!;
const selectedMic = await firstValueFrom(
  platform.getUserMedia({
    audio: { deviceId: { exact: chosen.deviceId } },
  }),
);

selectedMic.stop();
mic.stop();
```

Экран и микрофон одновременно:

```ts
import { combineLatest } from "rxjs";

combineLatest([
  platform.getDisplayMedia({ video: true }),
  platform.getUserMedia({ audio: true }),
]).subscribe(([screen, mic]) => {
  platform.createRecording({ streams: [screen, mic] }).subscribe((rec) => {
    rec.start().subscribe();
  });
});
```

### `createRecording`

Принимает один или несколько `MediaStreamRef`, на клиенте объединяет их дорожки в один `MediaStream` и записывает через `MediaRecorder`. Методы записи: `start`, `pause`, `resume`, `stop`, `destroy`.

`stop()` возвращает `Observable<LocalFile>` — ссылку на blob на клиенте с описанием, включая `duration` и `kind`. `file.url` можно передать в `createAudio` или `createVideo`, файл можно загрузить на сервер через `file.upload`, а сохранить на устройство — через `platform.downloadFile(file.url, file.name)`.

```ts
platform.getUserMedia({ audio: true }).subscribe((mic) => {
  platform.createRecording({ streams: mic }).subscribe((rec) => {
    rec.start().subscribe();
    // …
    rec.stop().subscribe((file) => {
      platform.createAudio({ src: file.url }).subscribe((audio) => {
        audio.play();
      });
    });
  });
});
```

Тонкости:

- `getDisplayMedia` и первый вызов `getUserMedia` требуют разрешения и действия пользователя (например, нажатия).
- Браузерный `MediaRecorder` одноразовый. Повторный `start()` после `stop()` создаёт новый recorder на тех же потоках.
- `stop()` записи не останавливает дорожки — для этого вызывайте `MediaStreamRef.stop()`.
- После `stop()` blob принадлежит `LocalFile`. `recording.destroy()` закрывает запись, но не освобождает URL (`revokeObjectURL`).

Подробные сценарии — чат, выбор микрофона, пауза, экран с микрофоном, ошибки, жизненный цикл — в рецепте [Захват и запись медиа](recipes/media-capture-and-recording.md).

### `LocalFile`

Ссылка на blob на клиенте — из `filePicker` или `recording.stop()`. Сами данные остаются на клиенте, BFF только отправляет команды.

| Метод             | Возвращает                                                       | Описание                                                                                                   |
| ----------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `upload(options)` | `Observable<LocalFileUploadProgress \| LocalFileUploadResponse>` | Отправляет файл POST-запросом multipart: сначала события прогресса, потом ответ, затем завершение. Отписка прерывает загрузку |
| `destroy()`       | `Observable<void>`                                               | Освобождает URL (`revokeObjectURL`) и убирает файл из реестра                                              |

События `upload` различайте через `instanceof LocalFileUploadProgress` и `instanceof LocalFileUploadResponse`. Сохранить файл на устройство можно через `platform.downloadFile(file.url, file.name)`, у `LocalFile` такого метода нет.

## Как выбирать уровень

1. Начинайте с методов базового `Platform`, если их хватает.
2. Если нужен API конкретной платформы, проверьте её через `instanceof`.
3. Для возможностей веба, мобильных устройств или мини-приложений переходите к нужному классу.

## Дальше

- [Раскладка](../2-concepts/layout.md) — `stack`, `grid`, `row`, `column` и `surface`.
- [Сборник рецептов](recipes/cookbook.md) — короткие примеры использования платформ.
