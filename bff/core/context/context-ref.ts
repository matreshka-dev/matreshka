import { JsonObject } from "@matreshka/client-bff-protocol/types/json";
import { Observable } from "rxjs";
import { Paths, PathValue } from "ts-essentials";
import { z } from "zod";
import {
  ContextLocalActionConfig,
  SyncOffConfig,
} from "../actions/context-local-action-config";
import { decContextValue, DecContextValue } from "../actions/dec-context-value";
import { incContextValue, IncContextValue } from "../actions/inc-context-value";
import {
  createSetContext,
  LocalDataPathPatch,
  SetContext,
} from "../actions/set-context";
import {
  toggleContextValue,
  ToggleContextValue,
} from "../actions/toggle-context-value";
import { currentClient } from "../client-context";
import type { ContextUpdateDelivery } from "../types/context-update-delivery";
import {
  ValueOrContextRef,
  WritableContextRefOfValue,
} from "../types/context-value-ref";
import {
  Context,
  ContextPathPatch,
  IsAny,
  WritableContextPath,
  WritablePathValue,
} from "./context";

/**
 * Можно ли писать по ref с синхронизацией на BFF: путь есть в `schema`,
 * а тип значения в `schema` совместим с `Expected`.
 *
 * - `SchemaType = any` (дефолт `Context` / `ContextRef`) — можно.
 * - `PathType = any` — нельзя.
 * - Union путей — можно, только если можно по каждому из них.
 * - Generic `K extends …` не доказывается: conditional остаётся отложенным.
 */
type CanSync<
  ContextType extends JsonObject,
  PathType extends string,
  SchemaType extends z.ZodObject | undefined,
  Expected = unknown,
> =
  IsAny<PathType> extends true
    ? false
    : IsAny<SchemaType> extends true
      ? true
      : PathType extends WritableContextPath<ContextType, SchemaType>
        ? [WritablePathValue<SchemaType, PathType>] extends [Expected]
          ? true
          : false
        : false;

/** Значение по пути — `Expected`; `any` и `never` не подходят. */
type IsValueOf<Value, Expected> =
  IsAny<Value> extends true
    ? false
    : [Value] extends [never]
      ? false
      : [Value] extends [Expected]
        ? true
        : false;

/*
 * Сигнатуры ниже: при `CanSync` config необязателен, иначе обязателен
 * `{ sync: false }`. Не overload'ы: их нельзя присвоить в `WritableContextRefOfValue`.
 * Части `local` — отдельные алиасы: если собрать их в один inline-тип,
 * `ContextRef<…>` перестаёт присваиваться в `ContextRefOfValue`.
 */

type ContextRefLocalSet<
  ContextType extends JsonObject,
  PathType extends string,
  SchemaType extends z.ZodObject | undefined,
> = {
  set: [CanSync<ContextType, PathType, SchemaType>] extends [true]
    ? (
        value: ValueOrContextRef<PathValue<ContextType, PathType>>,
        config?: ContextLocalActionConfig,
      ) => SetContext<any, any>
    : (
        value: ValueOrContextRef<PathValue<ContextType, PathType>>,
        config: SyncOffConfig,
      ) => SetContext<any, any>;
};

type ContextRefLocalToggle<
  ContextType extends JsonObject,
  PathType extends string,
  SchemaType extends z.ZodObject | undefined,
> =
  IsValueOf<PathValue<ContextType, PathType>, boolean | undefined> extends true
    ? {
        toggle: [
          CanSync<ContextType, PathType, SchemaType, boolean | undefined>,
        ] extends [true]
          ? (config?: ContextLocalActionConfig) => ToggleContextValue
          : (config: SyncOffConfig) => ToggleContextValue;
      }
    : unknown;

type ContextRefLocalNumeric<
  ContextType extends JsonObject,
  PathType extends string,
  SchemaType extends z.ZodObject | undefined,
> =
  IsValueOf<PathValue<ContextType, PathType>, number | undefined> extends true
    ? [CanSync<ContextType, PathType, SchemaType, number | undefined>] extends [
        true,
      ]
      ? {
          inc: (
            step?: Step,
            config?: ContextLocalActionConfig,
          ) => IncContextValue;
          dec: (
            step?: Step,
            config?: ContextLocalActionConfig,
          ) => DecContextValue;
        }
      : {
          inc: (
            step: Step | undefined,
            config: SyncOffConfig,
          ) => IncContextValue;
          dec: (
            step: Step | undefined,
            config: SyncOffConfig,
          ) => DecContextValue;
        }
    : unknown;

type Step = ValueOrContextRef<number>;

/** Локальные действия по ref; `toggle` / `inc` / `dec` — по типу значения по пути. */
export type ContextRefLocalActions<
  ContextType extends JsonObject,
  PathType extends string,
  SchemaType extends z.ZodObject | undefined,
> = ContextRefLocalSet<ContextType, PathType, SchemaType> &
  ContextRefLocalToggle<ContextType, PathType, SchemaType> &
  ContextRefLocalNumeric<ContextType, PathType, SchemaType>;

export type AnySchemaContextRef<
  ContextType extends JsonObject = any,
  PathType extends string = any,
> =
  | ContextRef<ContextType, PathType, undefined>
  | ContextRef<ContextType, PathType, z.ZodObject>
  | ContextRef<ContextType, PathType, any>;

function cloneContextValue<T>(value: T): T {
  if (value !== null && typeof value === "object") {
    return structuredClone(value);
  }
  return value;
}

export type ContextRefValueType<R extends AnySchemaContextRef> = R extends {
  readonly __valueType?: infer ValueType;
}
  ? Exclude<ValueType, undefined>
  : R extends ContextRef<infer ContextType, infer PathType, any>
    ? PathValue<ContextType, PathType>
    : never;

export class ContextRef<
  ContextType extends JsonObject = JsonObject,
  PathType extends string = string,
  SchemaType extends z.ZodObject | undefined = any,
> {
  readonly __schemaType?: SchemaType;
  /** Локальные (client-only) действия по этому ref. */
  readonly local = {
    set: (
      value: ValueOrContextRef<PathValue<ContextType, PathType>>,
      config?: ContextLocalActionConfig,
    ) => {
      const patch = {
        [this.path]: value,
      } as LocalDataPathPatch<ContextType>;
      return createSetContext(this.context, patch, config);
    },
    toggle: (config?: ContextLocalActionConfig) =>
      toggleContextValue(
        this as unknown as WritableContextRefOfValue<boolean | undefined>,
        config,
      ),
    inc: (
      step: ValueOrContextRef<number> = 1,
      config?: ContextLocalActionConfig,
    ) =>
      incContextValue(
        this as unknown as WritableContextRefOfValue<number | undefined>,
        step,
        config,
      ),
    dec: (
      step: ValueOrContextRef<number> = 1,
      config?: ContextLocalActionConfig,
    ) =>
      decContextValue(
        this as unknown as WritableContextRefOfValue<number | undefined>,
        step,
        config,
      ),
  } as unknown as ContextRefLocalActions<ContextType, PathType, SchemaType>;

  constructor(
    readonly context: Context<ContextType, SchemaType>,
    readonly path: PathType,
  ) {}

  /**
   * Продолжение пути в рамках того же контекста.
   * Строго типизировано: K должен быть путём внутри значения по текущему PathType.
   */
  ref<K extends Paths<PathValue<ContextType, PathType>>>(
    path: K,
  ): ContextRef<ContextType, `${PathType}.${K}`, SchemaType>;
  /**
   * Продолжение пути, если передан другой ContextRef того же контекста.
   * В этом случае итоговый путь становится `${PathType}.${P2}`.
   */
  ref<P2 extends string, OtherSchemaType extends z.ZodObject | undefined>(
    path: ContextRef<ContextType, P2, OtherSchemaType>,
  ): ContextRef<ContextType, `${PathType}.${P2}`, SchemaType>;
  ref(
    path:
      | Paths<PathValue<ContextType, PathType>>
      | ContextRef<ContextType, string, z.ZodObject | undefined>,
  ): ContextRef<ContextType, any, SchemaType> {
    if (path instanceof ContextRef) {
      const fullPath = `${this.path}.${path.path}`;
      return new ContextRef<ContextType, string, SchemaType>(
        this.context,
        fullPath,
      );
    }
    const fullPath = `${this.path}.${path}`;
    return new ContextRef<ContextType, string, SchemaType>(
      this.context,
      fullPath,
    );
  }
  /**
   * Дописывает к текущему пути **плейсхолдер** второго контекста: строку вида
   * `@{<id контекста other>.<путь other>}` (через `other.toString()`), без подстановки
   * значения на момент вызова.
   *
   * При каждом чтении {@link Context.get} подставляет в эту строку актуальное значение по
   * ссылке `other` (тот же механизм, что и для обычных путей с плейсхолдерами).
   * Если во втором контексте меняется строка-сегмент пути или индекс, одна и та же
   * ссылка `ContextRef` продолжает указывать на корректные данные.
   *
   * По типам `other` ограничен путём во втором контексте (`Paths<OtherContextType>`),
   * в отличие от склейки через обычный `ref` со строкой.
   *
   * Пример: текущий контекст `{ cards: { balance: number }[] }`, база `cards`; во
   * втором контексте поле `segment` хранит строку `"1.balance"` (или `"0.balance"`).
   * Тогда `this.context.ref("cards").strictRef(other.ref("segment"))` даёт хранимый
   * путь с суффиксом-плейсхолдером; после резолва читается `cards.<индекс>.balance`.
   *
   * Для ссылки из **другого** экземпляра `Context` второй контекст должен быть известен
   * рантайму (как и для любых `@{…}`), например через синхронизацию с клиентом.
   *
   * @experimental
   */
  strictRef<
    OtherContextType extends JsonObject,
    OtherSchemaType extends z.ZodObject | undefined,
    OtherPathType extends Paths<OtherContextType>,
  >(
    other: ContextRef<OtherContextType, OtherPathType, OtherSchemaType>,
  ): ContextRef<
    ContextType,
    `${PathType}.${PathValue<OtherContextType, OtherPathType> & string}`,
    SchemaType
  > {
    const fullPath = `${this.path}.${other.toString()}`;
    return new ContextRef<
      ContextType,
      `${PathType}.${PathValue<OtherContextType, OtherPathType> & string}`,
      SchemaType
    >(
      this.context,
      fullPath as `${PathType}.${PathValue<OtherContextType, OtherPathType> &
        string}`,
    );
  }
  /** Значение по текущему пути (делегирует {@link Context.get}). */
  get(): PathValue<ContextType, PathType> {
    return (this.context.get as (p: string) => unknown)(this.path) as PathValue<
      ContextType,
      PathType
    >;
  }

  /**
   * Запись значения по текущему пути через {@link Context.set}.
   * Hot Observable стартует в момент вызова. Уничтоженный контекст —
   * та же ошибка, что у {@link Context.set}.
   */
  set(
    value: PathValue<ContextType, PathType>,
  ): Observable<ContextUpdateDelivery> {
    return this.context.set({
      [this.path]: value,
    } as unknown as ContextPathPatch<ContextType>);
  }

  /**
   * Следующее значение по текущему пути из текущего снимка.
   *
   * Callback получает то же, что {@link get}, и возвращает значение того же типа.
   * Запись идёт через {@link set}.
   */
  update(
    updater: (
      current: PathValue<ContextType, PathType>,
    ) => PathValue<ContextType, PathType>,
  ): Observable<ContextUpdateDelivery> {
    return this.set(cloneContextValue(updater(this.get())));
  }

  toString() {
    return `@{${this.context.id}.${this.path}}`;
  }

  toJSON() {
    this.context.authorizeClient(currentClient());
    return `${this.context.id}.${this.path}`;
  }
}
