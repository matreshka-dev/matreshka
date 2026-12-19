# Когда уничтожать контекст

Страница для разработчиков BFF, которые уже знакомы с [контекстом](../2-concepts/context.md). Здесь описано, когда вызывать `context.destroy()`, чем отличаются контексты страницы, сессии и компонента, и какие шаблоны кода для них подходят.

Как сообщение `context-destroy`, удержания (holds) и `pendingDestroy` работают на клиенте, описано в [Жизненном цикле контекста](../architecture/context-lifecycle.md). Ограничения по памяти при эксплуатации — в [Эксплуатации](../architecture/operations.md).

## Зачем вызывать destroy()

Каждый `Context` на BFF занимает память процесса: объект с данными, подписки на `Client`, запись в реестре, синхронизация с браузером. **Если состояние больше не нужно, завершите его явно** вызовом `context.destroy()`. Уничтожен ли контекст, проверяет `context.isDestroyed()`.

Что делает `destroy()`:

- запрещает `get`, `set`, `replace`, `watch` и сериализацию ref;
- завершает поток данных и снимает подписки на BFF;
- отправляет клиентам сообщение **`context-destroy`**;
- удаляет контекст из реестра, и память на сервере освобождается.

Локальная копия на клиенте снимается отдельно: по удержаниям в `ComponentHub`, когда интерфейс перестаёт ссылаться на этот id.

## Когда destroy() нужен

| Сценарий | Сколько живёт | Нужно ли вызывать `destroy()` в приложении |
| -------- | ------------- | ------------------------------------------ |
| Контекст **страницы или диалога** | Пока открыт entry (маршрут или модальное окно) | **Да**, по `stopUsing$` entry |
| **Сессионный** контекст на `Client` | Пока жив WebSocket-клиент (корзина, шапка, профиль) | **Нет** при каждом уходе со страницы. **Да** при выходе из приложения или смене учётной записи |
| **Вспомогательный** контекст **своего** BFF-компонента | Пока компонент используется на BFF (`stopUsing$`) | **Да**, вместе с компонентом |
| Отключился последний клиент (по умолчанию) | Никто не ссылается на id | **Автоматически**: реестр сам вызывает `destroy()` |
| Кэш на весь процесс BFF (`persistent: true`) | Всё время работы процесса или до явного сброса | **Очень важно** вызвать `destroy()` вручную, если кэш не нужен всё это время. Автоматическое уничтожение после последнего клиента **выключено** |

## Обычный контекст и persistent

**Обычный контекст (`persistent: false`):**

- Когда отвязывается **последний** клиент, BFF **всегда** уничтожает контекст. Хранить его без клиентов бесконечно не получится.
- Ручной `destroy()` при закрытии entry, выходе пользователя или завершении компонента — это **оптимизация по времени**: память освобождается **раньше**, пока другой клиент теоретически ещё мог бы держать тот же id (для контекстов страниц такое бывает редко).

**Persistent-контекст (`persistent: true`):**

- Контекст **переживает** время, когда к нему не привязан ни один клиент. Данные остаются в реестре до вызова **`context.destroy()`**.
- Если по задаче кэш не должен жить всё время работы процесса, заранее продумайте, когда его уничтожать: при перезагрузке данных, смене версии, остановке. Иначе на BFF будет утечка памяти.
- Не путайте его с контекстом на клиента (`WeakMap<Client, Context>`). Там память растёт вместе с числом клиентов. Persistent-контекст — это **один** id на процесс, общий для всех, кто пользуется им одновременно.

```ts
import { createContext } from "@matreshka/bff/core";

let catalogContext = createContext({
  persistent: true,
  preload: true,
  data: async () => loadCatalogOnce(),
});

export function invalidateCatalogContext() {
  catalogContext.destroy();
  catalogContext = createContext({
    persistent: true,
    preload: true,
    data: async () => loadCatalogOnce(),
  });
}
```

**Навигация внутри одной сессии сама по себе контексты не уничтожает.** Пользователь ушёл со страницы, но `Client` на BFF жив, и контекст страницы без `destroy()` останется в памяти вместе со своими подписками.

Расход памяти BFF зависит от **числа живых контекстов у активных клиентов**, а не от того, сколько раз открывали страницу.

## 1. Контекст страницы или диалога

Состояние формы, списка или карточки нужно, только пока открыт экран. Обычный приём — подписаться на **`stopUsing$`** entry (он срабатывает, когда снят последний клиентский инстанс страницы или диалога) и вызвать `destroy()`:

```ts
import type { Context } from "@matreshka/bff/core";
import type { JsonObject } from "@matreshka/client-bff-protocol/types/json";
import type { Observable } from "rxjs";
import { createContext } from "@matreshka/bff/core";

function destroyContextWithEntry<T extends JsonObject>(
  entry: { stopUsing$: Observable<void> },
  context: Context<T>,
): Context<T> {
  entry.stopUsing$.subscribe(() => {
    if (!context.isDestroyed()) {
      context.destroy();
    }
  });
  return context;
}

export class ProfilePage extends Page {
  context = destroyContextWithEntry(
    this,
    createContext({
      data: async () => ({ name: "Alice" }),
    }),
  );
}
```

Такую функцию удобно вынести в проект и вызывать из базового класса страниц, например методом `entryContext(context)` на общем базовом `Page`. Тогда не придётся повторять подписку на `stopUsing$` в каждом диалоге.

Если контекст создали заранее, а диалог так и не открылся, привязать контекст не к чему. В этом случае вызовите `context.destroy()` вручную в ветке ошибки.

Долгие подписки на `watch()` внутри entry завершайте через `takeUntil(this.destroy$)` или `takeUntil(entry.stopUsing$)`; см. [Контекст](../2-concepts/context.md).

## 2. Контекст сессии

Некоторые данные **общие для всего приложения у одного пользователя**: корзина, счётчик уведомлений, выбранное рабочее пространство, глобальный поиск в оболочке приложения. Для них создают один `Context` на **`Client`** и кэшируют в `WeakMap<Client, Context>`:

```ts
import { Client, Context, createContext, currentClient } from "@matreshka/bff/core";

const CACHE = new WeakMap<Client, Context<{ unread: number }>>();

export function currentSessionContext(): Context<{ unread: number }> {
  const client = currentClient();
  let context = CACHE.get(client);
  if (context === undefined) {
    context = createContext({
      preload: true,
      data: async () => ({ unread: await loadUnread() }),
    });
    CACHE.set(client, context);
  }
  return context;
}

export function destroySessionContext(client: Client = currentClient()) {
  const context = CACHE.get(client);
  if (context === undefined) return;
  CACHE.delete(client);
  context.destroy();
}
```

Такой контекст **не уничтожают при каждой навигации**, иначе общие данные будут загружаться заново на каждой странице. Подписки на внешние источники завершают по **`client.destroy$`** — когда сессия закончилась или истёк период ожидания переподключения. `destroySessionContext` вызывают явно при выходе пользователя или смене учётной записи.

Пара функций с понятными именами `current…Context()` и `destroy…Context(client)` помогает держать кэш в соответствии с жизненным циклом сессии.

## 3. Контекст раздела приложения

Это тоже один контекст на клиента, но с **узкой областью** — например, строка поиска в оболочке одного раздела приложения. Он живёт, пока пользователь находится в этом разделе. При уходе с маршрута вызывают отдельный `destroy…Context()`, подписки завершают через `takeUntil(client.destroy$)`. Вызывать уничтожение удобно из route guard или базовой страницы раздела, когда меняется корневой раздел.

Это не общий контекст для всех пользователей сервера: память по-прежнему выделяется **на каждого подключённого `Client`**, но **не растёт с каждым открытием страницы** внутри сессии.

## 4. Вспомогательный контекст своего BFF-компонента

Иногда контекста страницы мало. Переиспользуемый **собственный** компонент может хранить техническое состояние отдельно от данных экрана: индексы для `strictRef`, внутреннее состояние виджета, кэш промежуточных значений. Тогда внутри класса компонента создают **второй** `Context`, который снаружи не виден как контекст страницы.

Обычно он живёт так:

- один контекст на один экземпляр BFF-компонента (поле класса);
- при сериализации для клиента вызывается `authorizeClient(instance.client)` (или используется ref, который сам привяжет клиента), иначе `ContextRef` в свойствах не будет синхронизироваться;
- по **`stopUsing$`** компонента (сняты все его клиентские инстансы) вызывается **`context.destroy()`**, если контекст больше никому не нужен.

```ts
import { createContext } from "@matreshka/bff/core";

export class MyListWidget extends Component {
  private readonly indexStore = createContext({
    preload: this.config.preload,
    data: async () => ({}),
  });

  constructor(config: MyListWidgetConfig) {
    super(config);
    void this.indexStore.init();
    this.stopUsing$.subscribe(() => {
      if (!this.indexStore.isDestroyed()) {
        this.indexStore.destroy();
      }
    });
  }

  serialize(instance: ComponentInstance<this>) {
    if (instance.client) {
      this.indexStore.authorizeClient(instance.client);
    }
    return super.serialize(instance);
  }
}
```

Данные предметной области по-прежнему лучше хранить в контексте страницы и уничтожать его по `stopUsing$` страницы. Вспомогательный контекст живёт **меньше** — только пока живёт компонент.

Встроенные `forEach` и `itemList` устроены так же: у каждого компонента отдельный контекст индексов. Когда пишете свои списки и виджеты, ориентируйтесь на этот шаблон, а не на `destroyContextWithEntry` для страниц.

## 5. Асинхронный код после ухода со страницы

После `destroy()` вызовы `get`, `set`, `replace`, `update`, `ref.set()` и `ref.update()` на BFF бросают ошибку. Если обработчик продолжает работу после `await`, проверяйте `isDestroyed()`.

## Дальше

- [Контекст](../2-concepts/context.md) — `ref`, `preload`, подписки на `watch()`.
- [Жизненный цикл контекста](../architecture/context-lifecycle.md) — BFF и клиент, удержания, ошибки при завершении.
- [Протокол](../architecture/protocol.md) — сообщения `context-init`, `context-values`, `context-destroy`.
