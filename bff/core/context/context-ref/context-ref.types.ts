import { JsonObject } from "@matreshka/client-bff-protocol/types/json";
import { PathValue } from "ts-essentials";
import { z } from "zod";
import {
  ContextLocalActionConfig,
  SyncOffConfig,
} from "../../actions/context-local-action-config";
import { DecContextValue } from "../../actions/dec-context-value";
import { IncContextValue } from "../../actions/inc-context-value";
import { SetContext } from "../../actions/set-context";
import { ToggleContextValue } from "../../actions/toggle-context-value";
import { ValueOrContextRef } from "../../types/context-value-ref";
import { IsAny, WritableContextPath, WritablePathValue } from "../context";
import type { ContextRef } from "./context-ref";

/**
 * Можно ли писать по ref с синхронизацией на BFF: путь есть в `schema`,
 * а тип значения в `schema` совместим с `Expected`.
 *
 * - `SchemaType = any` (дефолт `Context` / `ContextRef`) — можно.
 * - `PathType = any` — нельзя.
 * - Union путей — можно, только если можно по каждому из них.
 * - Generic `K extends …` не доказывается: conditional остаётся отложенным.
 */
export type CanSync<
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
export type IsValueOf<Value, Expected> =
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

export type ContextRefLocalSet<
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

export type ContextRefLocalToggle<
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

export type ContextRefLocalNumeric<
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

export type Step = ValueOrContextRef<number>;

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

export type ContextRefValueType<R extends AnySchemaContextRef> = R extends {
  readonly __valueType?: infer ValueType;
}
  ? Exclude<ValueType, undefined>
  : R extends ContextRef<infer ContextType, infer PathType, any>
    ? PathValue<ContextType, PathType>
    : never;
