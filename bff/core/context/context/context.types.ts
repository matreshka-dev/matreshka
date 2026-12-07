import { JsonObject } from "@matreshka/client-bff-protocol/types/json";
import { Paths, PathValue } from "ts-essentials";
import { z } from "zod";
import type {
  SyncOffConfig,
  SyncOnConfig,
} from "../../actions/context-local-action-config";
import type { DecContextValue } from "../../actions/dec-context-value";
import type { IncContextValue } from "../../actions/inc-context-value";
import type {
  LocalContextPathPatch,
  LocalDataPathPatch,
  SetContext,
} from "../../actions/set-context";
import type { ToggleContextValue } from "../../actions/toggle-context-value";
import type { ValueOrContextRef } from "../../types/context-value-ref";

/** Частичное обновление данных контекста по dotted-путям (см. {@link Context.set}). */
export type ContextPathPatch<T extends JsonObject> = Partial<{
  [K in Paths<T>]: PathValue<T, K>;
}>;

/** Входная форма данных, которые клиент может отправить в `context-values`. */
export type WritableSchemaInput<S extends z.ZodObject | undefined> =
  S extends z.ZodObject
    ? z.input<S> extends JsonObject
      ? z.input<S>
      : never
    : never;

/**
 * Не `0 extends 1 & T`: для параметра `P extends string` TS заранее
 * сокращает `1 & P` до `never`, и `any` перестаёт распознаваться.
 */
export type IsAny<T> =
  (<G>() => G extends T ? 1 : 2) extends <G>() => G extends any ? 1 : 2
    ? true
    : false;

/** Dotted-пути, разрешённые для клиентской записи (по `schema`). */
export type WritablePath<S extends z.ZodObject | undefined> =
  IsAny<S> extends true
    ? string
    : S extends z.ZodObject
      ? Paths<WritableSchemaInput<S>>
      : never;

/** Тип значения по writable-пути `P` (из `schema` input). */
export type WritablePathValue<
  S extends z.ZodObject | undefined,
  P extends string,
> =
  IsAny<S> extends true
    ? any
    : S extends z.ZodObject
      ? P extends Paths<WritableSchemaInput<S>>
        ? PathValue<WritableSchemaInput<S>, P>
        : never
      : never;

/** Пересечение путей контекста и путей `schema`, доступных для client write. */
export type WritableContextPath<
  T extends JsonObject,
  S extends z.ZodObject | undefined,
> = Extract<Paths<T>, WritablePath<S>>;

/** Пути данных, значение по которым совместимо с `V`. */
export type DataPathOf<T extends JsonObject, V> = {
  [K in Paths<T>]: PathValue<T, K> extends V ? K : never;
}[Paths<T>];

/** Writable-пути, значение по которым совместимо с `V` и в данных, и в `schema`. */
export type SyncPathOf<
  T extends JsonObject,
  S extends z.ZodObject | undefined,
  V,
> = {
  [K in WritableContextPath<T, S>]: PathValue<T, K> extends V
    ? WritablePathValue<S, K> extends V
      ? K
      : never
    : never;
}[WritableContextPath<T, S>];

/** Без writable-путей patch для синхронизации пуст и принял бы любой объект. */
export type SyncPatch<
  T extends JsonObject,
  S extends z.ZodObject | undefined,
> = [WritableContextPath<T, S>] extends [never]
  ? never
  : LocalContextPathPatch<T, S>;

export type Step = ValueOrContextRef<number>;

/**
 * Каждый метод — пара перегрузок:
 * - с синхронизацией (config необязателен) — только writable-пути по `schema`;
 * - с `{ sync: false }` — любой путь данных подходящего типа.
 */
export type ContextLocalApi<
  T extends JsonObject,
  S extends z.ZodObject | undefined,
> = {
  set: {
    (patch: SyncPatch<T, S>, config?: SyncOnConfig): SetContext<T, S>;
    (patch: LocalDataPathPatch<T>, config: SyncOffConfig): SetContext<T, S>;
  };
  toggle: {
    (
      path: SyncPathOf<T, S, boolean | undefined>,
      config?: SyncOnConfig,
    ): ToggleContextValue;
    (
      path: DataPathOf<T, boolean | undefined>,
      config: SyncOffConfig,
    ): ToggleContextValue;
  };
  inc: ContextLocalStep<T, S, IncContextValue>;
  dec: ContextLocalStep<T, S, DecContextValue>;
};

export type ContextLocalStep<
  T extends JsonObject,
  S extends z.ZodObject | undefined,
  Action,
> = {
  (
    path: SyncPathOf<T, S, number | undefined>,
    step?: Step,
    config?: SyncOnConfig,
  ): Action;
  (
    path: DataPathOf<T, number | undefined>,
    step: Step | undefined,
    config: SyncOffConfig,
  ): Action;
};

/**
 * Пустая strict-схема: клиент не может менять данные контекста через `context-values`.
 * Используется во внутренних контекстах (ForEach, ItemList).
 */
export type ContextClientUpdatesForbiddenSchema = z.ZodObject<
  Record<string, never>,
  z.core.$strict
> & {
  readonly __contextClientUpdatesForbidden?: unique symbol;
};

/** @see ContextClientUpdatesForbiddenSchema */
export const contextClientUpdatesForbiddenSchema = z.strictObject(
  {},
) as ContextClientUpdatesForbiddenSchema;

export type ContextRuntimeInit<
  T extends JsonObject,
  S extends z.ZodObject | undefined,
> = {
  data: () => Promise<T>;

  schema?: S;

  preload?: boolean;

  persistent?: boolean;
};
