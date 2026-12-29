import {
  createContextDestroyMessage,
  createContextInitMessage,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/context/index";
import type { TargetedClientToBffMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-message";
import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import {
  isTargeted,
  isType,
} from "@matreshka/client-bff-protocol/messages/message";
import { JsonObject } from "@matreshka/client-bff-protocol/types/json";
import { assertSafeDottedPath } from "@matreshka/shared/utils/assert-safe-dotted-path";
import { fetchFromObject } from "@matreshka/shared/utils/fetch-from-object";
import { setObjectProperty } from "@matreshka/shared/utils/set-object-property";
import {
  BehaviorSubject,
  EMPTY,
  filter,
  Observable,
  ReplaySubject,
  Subscription,
  switchMap,
  take,
} from "rxjs";
import { Paths, PathValue } from "ts-essentials";
import { z } from "zod";
import type { Client } from "../../session/client";
import { currentClient } from "../../session/client-context";
import { ContextUpdateDelivery } from "../../types/context-update-delivery";
import { assertNonOverlappingContextPaths } from "../../utils/assert-non-overlapping-context-paths";
import { replaceContextKeys } from "../../utils/replace-context-keys";
import { assertClientUpdateSchemaSupported } from "../assert-client-update-schema";
import { ContextRef } from "../context-ref";
import {
  parseClientChange,
  parseClientValuesPayload,
} from "./client-update-validation";
import { ContextIncomingQueue } from "./context-incoming-queue";
import { createContextLocalApi } from "./context-local-api";
import {
  bindClient,
  getContextById,
  getRegistryEntry,
  isClientBound,
  isInitSent,
  markInitSent,
  registerContext,
  unbindClient,
  unregisterContext,
} from "./context-registry";
import { ContextSync } from "./context-sync";
import {
  type ContextLocalApi,
  type ContextPathPatch,
  type ContextRuntimeInit,
} from "./context.types";

export type { ContextUpdateDelivery } from "../../types/context-update-delivery";
export * from "../context-create";
export * from "./context.types";

/** Отделяет чтение через {@link Context.get} от живого дерева в хранилище. */
function cloneGetResult(value: unknown): unknown {
  if (value !== null && typeof value === "object") {
    return structuredClone(value);
  }
  return value;
}

/**
 * Контекст данных, связанных с клиентом.
 *
 * @internal Создавайте экземпляры через {@link createContext}.
 *
 * @template T Тип структуры данных контекста.
 *
 * Zod-схема клиентских изменений задаётся в {@link createContext} через поле `schema`,
 * а не вторым type-параметром: так проще согласовать runtime-схему и тип данных.
 */
export class Context<
  T extends JsonObject,
  S extends z.ZodObject | undefined = any,
> {
  /** Уникальный идентификатор контекста */
  readonly id = crypto.randomUUID();
  /** Реактивное хранилище данных контекста. */
  protected data$?: BehaviorSubject<T>;
  /** Схема валидации данных контекста */
  readonly schema?: S;
  /** Флаг, указывающий, что контекст должен быть инициализирован при авторизации клиента */
  readonly preload: boolean;
  /**
   * Не вызывать {@link destroy} автоматически при отвязке последнего клиента.
   * Явный {@link destroy} по-прежнему обязателен, если данные не нужны весь runtime.
   */
  readonly persistent: boolean;
  /** Локальные (client-only) действия над данными этого контекста. */
  readonly local: ContextLocalApi<T, S> = createContextLocalApi(this);
  /** Реактивное хранилище инициализации контекста */
  private _init$ = new ReplaySubject<void>(1);
  readonly init$ = this._init$.asObservable();
  private initDataCallback?: () => Promise<T>;
  private initPromise?: Promise<this>;
  private initializing = false;
  private destroyed = false;
  private clientSubscriptions = new Map<Client, Subscription>();
  /** Рассылка изменений клиентам и ожидание доставки. */
  private readonly sync = new ContextSync<T>({
    contextId: this.id,
    getClients: () => getRegistryEntry(this.id)?.clients.keys() ?? [],
    isSuppressed: () => this.initializing,
  });
  /** Последовательная обработка входящих сообщений клиентов. */
  private readonly incoming = new ContextIncomingQueue((client, message) =>
    this.handleTargetedClientMessage(client, message),
  );

  private assertNotDestroyed() {
    if (this.destroyed) {
      throw new Error(`Context ${this.id} has been destroyed`);
    }
  }

  private assertInitialized(): asserts this is this & {
    data$: BehaviorSubject<T>;
  } {
    if (!this.data$) {
      throw new Error(`Context ${this.id} is not initialized`);
    }
  }

  private async handleTargetedClientMessage(
    client: Client,
    message: TargetedClientToBffMessage,
  ): Promise<void> {
    if (this.destroyed) {
      return;
    }
    if (isType(ClientToBffType.ContextInit)(message)) {
      await this.init();
      if (this.destroyed || !isClientBound(this.id, client)) {
        return;
      }
      this.sendContextInit(client);
      if (!isInitSent(this.id, client)) {
        markInitSent(this.id, client);
      }
      return;
    }
    if (isType(ClientToBffType.ContextValues)(message)) {
      const changes = parseClientValuesPayload(message.payload);
      const patch: Partial<Record<string, unknown>> = {};
      for (const change of changes) {
        patch[change.key] = await parseClientChange(
          this.id,
          this.schema,
          change.key,
          change.value,
        );
        if (this.destroyed || !isClientBound(this.id, client)) {
          return;
        }
      }
      if (this.destroyed || !isClientBound(this.id, client)) {
        return;
      }
      this.sync.markChangedBy(client);
      this.set(patch as ContextPathPatch<T>);
    }
  }

  /** Ошибка загрузки initDataCallback — в error$ всех клиентов, привязанных к контексту. */
  private reportInitFailureToClients(error: unknown) {
    getRegistryEntry(this.id)?.clients.forEach((_, client) => {
      client.error$.next(error);
    });
  }

  /**
   * Фабричный runtime-вход для {@link createContext}.
   * Не используйте напрямую в прикладном коде — это обходит compile-time проверку schema↔data.
   *
   * @internal
   * @deprecated Internal API. Use createContext(...) instead.
   */
  static createRuntime<
    U extends JsonObject,
    SchemaType extends z.ZodObject | undefined,
  >(config: ContextRuntimeInit<U, SchemaType>): Context<U, SchemaType> {
    return new Context<U, SchemaType>(config);
  }

  /**
   * Создаёт экземпляр контекста, привязанный к конкретному клиенту.
   *
   * Подписывается на входящие сообщения от клиента и ошибки, связанные с этим контекстом.
  
   */
  protected constructor(config: ContextRuntimeInit<T, S>) {
    this.schema = config.schema;

    if (this.schema) {
      assertClientUpdateSchemaSupported(this.schema);
    }
    registerContext(this);
    this.initDataCallback = config.data;
    this.preload = config.preload ?? false;
    this.persistent = config.persistent ?? false;
  }

  /** `data$` создан (init мог ещё выполняться — см. {@link init}). */
  inited() {
    return !!this.data$;
  }

  /** Данные загружены: `initDataCallback` завершился. */
  private isInitComplete() {
    return !!this.data$ && !this.initializing;
  }

  /** Контекст уничтожен и больше не может использоваться. */
  isDestroyed() {
    return this.destroyed;
  }

  destroy() {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    this.incoming.dispose();

    getRegistryEntry(this.id)?.clients.forEach((_, client) => {
      client.outcomingMessage$.next(createContextDestroyMessage(this.id));
    });

    for (const subscription of this.clientSubscriptions.values()) {
      subscription.unsubscribe();
    }
    this.clientSubscriptions.clear();

    this.sync.dispose();

    this.data$?.complete();
    this.data$ = undefined;
    this.initializing = false;
    this.initPromise = undefined;
    this.initDataCallback = undefined;
    this._init$.complete();
    unregisterContext(this.id);
  }

  private sendContextInit(client: Client) {
    if (this.destroyed || !this.data$) {
      return;
    }
    client.outcomingMessage$.next(
      createContextInitMessage(this.id, structuredClone(this.data$.getValue())),
    );
  }

  private releaseClientBinding(client: Client) {
    this.clientSubscriptions.get(client)?.unsubscribe();
    this.clientSubscriptions.delete(client);
  }

  authorizeClient(client: Client) {
    this.assertNotDestroyed();
    if (!bindClient(this, client)) {
      return;
    }
    if (this.preload) {
      void this.init()
        .then(() => {
          if (this.destroyed || !isClientBound(this.id, client)) {
            return;
          }
          this.sendContextInit(client);
          markInitSent(this.id, client);
        })
        .catch(() => {});
    }
    const clientSubscription = new Subscription();
    this.clientSubscriptions.set(client, clientSubscription);
    clientSubscription.add(
      client.destroy$.subscribe(() => {
        if (this.destroyed) {
          return;
        }
        this.releaseClientBinding(client);
        const lastClientUnbound = unbindClient(this.id, client);
        if (lastClientUnbound && !this.persistent) {
          this.destroy();
        }
      }),
    );
    clientSubscription.add(
      client.incomingMessage$
        .pipe(
          filter(
            (message): message is TargetedClientToBffMessage =>
              isTargeted(message) && message.target === this.id,
          ),
        )
        .subscribe((message) => {
          this.incoming.push(client, message);
        }),
    );
  }

  /** Подключает рассылку изменений `data$` клиентам (для подклассов с синхронным init). */
  protected subscribeToDataChanges() {
    this.sync.attach(this.data$!);
  }

  private updateDataAndWait(
    mutator: (currentData: T) => T,
  ): Observable<ContextUpdateDelivery> {
    this.assertNotDestroyed();
    this.assertInitialized();

    const currentData = this.data$.getValue();
    const nextData = mutator(structuredClone(currentData));
    return this.sync.commit(currentData, nextData, () =>
      this.data$.next(nextData),
    );
  }

  /**
   * Инициализирует контекст: создаёт `data$`, загружает начальные данные через
   * `initDataCallback` и запускает синхронизацию с клиентами.
   *
   * Повторные вызовы безопасны: параллельные `init()` ждут один и тот же promise.
   *
   * Семантика ошибок:
   * - `await context.init()` — reject при сбое загрузки (для `boot()`, диалогов).
   * - `void context.init()` — reject не уходит в unhandledRejection; ошибка в `client.error$`.
   * - `destroy()` во время async-загрузки — тихий выход, без throw (ожидаемая гонка).
   *
   * @returns Текущий экземпляр контекста (resolve) или reject при ошибке загрузки.
   */
  async init() {
    // Контекст уже уничтожен — не бросаем, чтобы fire-and-forget init() после
    // закрытия диалога не давал unhandledRejection.
    if (this.destroyed) {
      return this;
    }

    // Сначала ждём уже запущенный init (в т.ч. void context.init() в конструкторе диалога).
    // Нельзя проверять inited() раньше initPromise: data$ появляется с {} до await initDataCallback().
    if (this.initPromise) return this.initPromise;
    if (this.isInitComplete()) return this;

    // Базовый promise загрузки. Отдельно от initPromise, чтобы развести:
    // - обработку ошибок для await-вызовов;
    // - подавление unhandledRejection для void-вызовов.
    const loading = (async () => {
      if (this.destroyed) {
        return this;
      }

      // data$ создаём синхронно до await, чтобы не было окна data$ === undefined
      // (например, при сериализации компонента во время init()).
      this.initializing = true;
      this.data$ = new BehaviorSubject({} as T);

      this.sync.attach(this.data$);

      const initialData = await this.initDataCallback!();

      // Диалог/страница могли закрыться, пока ждали initDataCallback — не применяем данные.
      if (this.destroyed) {
        return this;
      }

      this.data$.next(initialData);
      this.initializing = false;

      this._init$.next();
      return this;
    })();

    // Первая «страховка»: гасим reject у loading для void context.init().
    void loading.catch(() => {});

    this.initPromise = loading.catch((e) => {
      // Сбрасываем promise, чтобы следующий init() мог повторить попытку.
      this.initPromise = undefined;

      // destroy() во время загрузки — не считаем ошибкой.
      if (this.destroyed) {
        return this;
      }

      this.reportInitFailureToClients(e);
      throw e;
    });

    // Вторая «страховка»: initPromise re-throw'ит ошибку для await context.init(),
    // но для void-вызова reject не должен становиться unhandled.
    void this.initPromise.catch(() => {});

    return this.initPromise;
  }

  /**
   * Возвращает значение из контекста по указанному пути.
   *
   * Путь может содержать плейсхолдеры, которые будут заменены актуальными значениями.
   * Объекты и массивы — **копия** ({@link structuredClone}); in-place мутация результата
   * не меняет контекст. Для снимка всего `T` — {@link snapshot}.
   *
   * @param path Строка с путём до значения.
   * @returns Значение по заданному пути или undefined.
   */
  get<K extends Paths<T>>(path: K): PathValue<T, K>;
  get(path: string): unknown {
    this.assertNotDestroyed();
    this.assertInitialized();
    const value = fetchFromObject(
      this.data$.getValue(),
      replaceContextKeys(path, getContextById) as Paths<T>,
    );
    return cloneGetResult(value);
  }

  /**
   * Частичное обновление данных по dotted-путям одним вызовом `next`.
   *
   * Предпочтительный способ правки нескольких полей на BFF. Ключ с явным
   * `undefined` применяется (отличие от отсутствующего ключа в patch).
   * Для целого снимка после load — {@link replace}.
   *
   * Возвращает hot {@link Observable}: на каждый receipt — {@link ContextUpdateDelivery}
   * с накопительным `delivered`; `complete` после всех адресатов. Пустой diff /
   * нет получателей — один `next({ delivered: [] })` и `complete`.
   * См. `docs/architecture/context-update-delivery.md`.
   */
  set(patch: ContextPathPatch<T>): Observable<ContextUpdateDelivery> {
    const paths = Object.keys(patch).filter((path) =>
      Object.prototype.hasOwnProperty.call(patch, path),
    );
    assertNonOverlappingContextPaths(paths);
    // setObjectProperty проверяет только один путь. Здесь отклоняем весь patch
    // до первой записи, даже если недопустимый путь идёт последним.
    for (const path of paths) {
      assertSafeDottedPath(path);
    }
    return this.updateDataAndWait((data) => {
      for (const path of paths as Paths<T>[]) {
        setObjectProperty(data, path, patch[path] as PathValue<T, typeof path>);
      }
      return data;
    });
  }

  /**
   * Полная замена корня контекста (результат load, `{ ...loaded, field }`).
   *
   * Не merge patch: переданный объект становится новым состоянием целиком.
   * Возвращает тот же hot {@link Observable}, что и {@link set}.
   */
  replace(data: T): Observable<ContextUpdateDelivery> {
    return this.updateDataAndWait(() => structuredClone(data));
  }

  /**
   * Следующее состояние целиком из текущего снимка `T`.
   *
   * Callback получает копию текущих данных и возвращает значение того же типа.
   * Результат сохраняется как structured clone, как в {@link replace}.
   * Возвращает тот же hot {@link Observable}, что и {@link set}.
   */
  update(updater: (current: T) => T): Observable<ContextUpdateDelivery> {
    return this.updateDataAndWait((current) =>
      structuredClone(updater(current)),
    );
  }

  /**
   * Глубокая копия всего `T` (structured clone корня).
   *
   * Для одного поля — {@link get}. Нужен, когда на время async нужен отсоединённый
   * снимок всего состояния, а не ссылка на живые данные.
   */
  snapshot(): T {
    this.assertNotDestroyed();
    this.assertInitialized();
    return structuredClone(this.data$.getValue());
  }

  /**
   * Read-only поток данных контекста для подписок и RxJS-операторов.
   *
   * Если {@link init} ещё не создал хранилище, подписка **ждёт** успешного init
   * ({@link init$}), затем ведёт себя как после init. При {@link destroy} до init
   * поток завершается без эмиссий.
   *
   * После подключения сразу эмитит текущее состояние, затем каждое обновление
   * через {@link set}, {@link replace}, {@link update} и т.п.
   */
  watch(): Observable<T> {
    this.assertNotDestroyed();

    // asObservable() — без .next у подписчиков; тот же поток, что у внутреннего Subject.
    const connect = (): Observable<T> => {
      if (this.destroyed || !this.data$) {
        // destroy до init: init$ уже complete, подписчик не должен висеть.
        return EMPTY;
      }
      return this.data$.asObservable();
    };

    // init уже создал Subject (в т.ч. промежуточный `{}` во время await load).
    if (this.data$) {
      return connect();
    }

    // boot() до init(): ждём успешный init, затем обычные эмиссии BehaviorSubject.
    return this.init$.pipe(
      take(1),
      switchMap(() => connect()),
    );
  }

  /**

   * @param path Путь до значения.
   * @returns Плейсхолдер для использования в шаблонах и компонентах.
   */
  ref<K extends Paths<T>>(path: K): ContextRef<T, K, S> {
    this.assertNotDestroyed();
    return new ContextRef<T, K, S>(this, path);
  }

  /**
   * Ссылка на значение в **этом** контексте по пути, который задаётся **во втором**
   * контексте строкой и меняется во времени.
   *
   * В отличие от прямого чтения `other.get()` при создании ссылки, в путь записывается
   * только плейсхолдер `@{<id контекста other>.<путь other>}` (см. `ContextRef.toString`).
   * При каждом обращении `Context.value` подставляет актуальное значение поля `other`;
   * это уже строка-путь относительно корня текущего контекста (например `cards.1.balance`).
   *
   * Типичный случай: во втором контексте хранится полный или частичный dotted-путь в данных
   * этого контекста; после мутации того поля одна и та же ссылка `strictRef` продолжает работать.
   *
   * Пример: `cardsContext` с данными `{ cards: [{ balance: 100 }, { balance: 200 }] }`;
   * во втором контексте `{ path: "cards.1.balance" }`. Вызов
   * `cardsContext.strictRef(pathContext.ref("path"))` при чтении даёт `200`.
   *
   * Для суффикса к фиксированному префиксу в этом же контексте используйте
   * `this.ref("…").strictRef(other)`.
   *
   * @experimental
   */
  strictRef<
    OtherContextType extends JsonObject,
    OtherSchemaType extends z.ZodObject | undefined,
    OtherPathType extends Paths<OtherContextType>,
  >(
    other: ContextRef<OtherContextType, OtherPathType, OtherSchemaType>,
  ): ContextRef<T, PathValue<OtherContextType, OtherPathType> & Paths<T>, S> {
    this.assertNotDestroyed();
    const path = other.toString() as PathValue<
      OtherContextType,
      OtherPathType
    > &
      Paths<T>;
    return new ContextRef<
      T,
      PathValue<OtherContextType, OtherPathType> & Paths<T>,
      S
    >(this, path);
  }

  toJSON() {
    this.assertNotDestroyed();
    this.authorizeClient(currentClient());
    return this.id;
  }
}

export type AnySchemaContext<T extends JsonObject = JsonObject> = Context<
  T,
  z.ZodObject | undefined
>;

/** Любой зарегистрированный контекст (с Zod-схемой или без). */
export type AnyContext = Context<any, any>;
