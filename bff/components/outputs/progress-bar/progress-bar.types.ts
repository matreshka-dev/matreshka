import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  NumberOutputContextRef,
  OutputInitConfig,
  OutputProperties,
} from "../output-component";
import type { ProgressBar } from "./progress-bar";

/**
 * Свойства компонента полоски прогресса.
 */
export type ProgressBarProperties = {} & OutputProperties;

/**
 * Конфигурация инициализации компонента полоски прогресса.
 */
export type ProgressBarInitConfig<
  ComponentType extends Componentable = ProgressBar,
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
  PropertiesType extends ProgressBarProperties = ProgressBarProperties,
> = {} & OutputInitConfig<number, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends NumberOutputContextRef> =
  ProgressBarInitConfig<ProgressBar, RefType>;

export type ProgressBarValueOrRef<RefType extends NumberOutputContextRef> =
  | number
  | CompatibleOutputRef<number, RefType>;
