import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  OutputInitConfig,
  OutputProperties,
  StringOutputContextRef,
} from "../output-component";
import type { Icon } from "./icon";

export type IconValue = string;

/**
 * Свойства компонента вывода иконки.
 */
export type IconProperties = {
  /**
   * Размер иконки в логических пикселях; на клиенте конвертируется в rem и задаёт ширину/высоту.
   */
  size: number;
} & OutputProperties;

/**
 * Конфигурация инициализации компонента вывода иконки.
 */
export type IconInitConfig<
  ComponentType extends Componentable = Icon,
  RefType extends StringOutputContextRef = StringOutputContextRef,
  PropertiesType extends IconProperties = IconProperties,
> = {
  /**
   * Размер иконки в логических пикселях; на клиенте конвертируется в rem и задаёт ширину/высоту.
   */
  size: number;
} & OutputInitConfig<IconValue, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends StringOutputContextRef> =
  IconInitConfig<Icon, RefType>;

export type IconValueOrRef<RefType extends StringOutputContextRef> =
  | IconValue
  | CompatibleOutputRef<IconValue, RefType>;
