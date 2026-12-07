import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  NumberOutputContextRef,
  OutputInitConfig,
  OutputProperties,
} from "../output-component";
import type { ProgressSpinner } from "./progress-spinner";

/**
 * Свойства компонента вывода прогресса.
 */
export type ProgressSpinnerProperties = {
  background?: boolean;
} & OutputProperties;

/**
 * Конфигурация инициализации компонента вывода числа.
 */
export type ProgressSpinnerInitConfig<
  ComponentType extends Componentable = ProgressSpinner,
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
  PropertiesType extends ProgressSpinnerProperties = ProgressSpinnerProperties,
> = {
  background?: boolean;
} & OutputInitConfig<number, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends NumberOutputContextRef> =
  ProgressSpinnerInitConfig<ProgressSpinner, RefType>;

export type SpinnerValueOrRef<RefType extends NumberOutputContextRef> =
  | number
  | CompatibleOutputRef<number, RefType>;
