import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  NumberOutputContextRef,
  OutputInitConfig,
  OutputProperties,
} from "../output-component";
import type { Number } from "./number";

export type NumericValue = number;

/**
 * Свойства компонента вывода числа.
 */
export type NumberProperties = {} & OutputProperties;

/**
 * Конфигурация инициализации компонента вывода числа.
 */
export type NumberInitConfig<
  ComponentType extends Componentable = Number,
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
  PropertiesType extends NumberProperties = NumberProperties,
> = {} & OutputInitConfig<NumericValue, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends NumberOutputContextRef> =
  NumberInitConfig<Number, RefType>;

export type NumberValueOrRef<RefType extends NumberOutputContextRef> =
  | NumericValue
  | CompatibleOutputRef<NumericValue, RefType>;
