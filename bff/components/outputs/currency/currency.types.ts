import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  NumberOutputContextRef,
  OutputInitConfig,
  OutputProperties,
} from "../output-component";
import type { Currency } from "./currency";

/**
 * Конфигурация инициализации компонента валюты.
 *
 * @property color Цвет текста из палитры.
 */
export type CurrencyProperties = {
  /**
   * Код валюты (например, "USD", "EUR").
   */
  currency: string;
  /**
   * Минимальное количество целых разрядов.
   *
   * Прокидывается на клиент в `Intl.NumberFormat` как `minimumIntegerDigits`.
   */
  minIntegerDigits?: number;
  /**
   * Минимальное количество дробных разрядов.
   *
   * Прокидывается на клиент в `Intl.NumberFormat` как `minimumFractionDigits`.
   */
  minFractionDigits?: number;
  /**
   * Максимальное количество дробных разрядов.
   *
   * Прокидывается на клиент в `Intl.NumberFormat` как `maximumFractionDigits`.
   */
  maxFractionDigits?: number;
} & OutputProperties;

/**
 * Конфигурация инициализации компонента валюты.
 */
export type CurrencyInitConfig<
  ComponentType extends Componentable = Currency,
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
  PropertiesType extends CurrencyProperties = CurrencyProperties,
> = {
  currency: string;
  minIntegerDigits?: number;
  minFractionDigits?: number;
  maxFractionDigits?: number;
} & OutputInitConfig<number, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends NumberOutputContextRef> =
  CurrencyInitConfig<Currency, RefType>;

export type CurrencyValueOrRef<RefType extends NumberOutputContextRef> =
  | number
  | CompatibleOutputRef<number, RefType>;
