import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { StandaloneComponent } from "../../../core";
import {
  NumberOutputContextRef,
  OutputComponent,
  outputValueRefToConfig,
} from "../output-component";
import type {
  CurrencyInitConfig,
  CurrencyProperties,
  CurrencyValueOrRef,
  DefaultInitConfigType,
} from "./currency.types";

export function currency<
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
>(
  options: Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
  valueOrRef: CurrencyValueOrRef<RefType>,
): Currency<RefType>;

export function currency<
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
>(config: CurrencyInitConfig<Currency, RefType>): Currency<RefType>;

export function currency<
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
>(
  arg0:
    | Omit<DefaultInitConfigType<RefType>, "value" | "ref">
    | CurrencyInitConfig<Currency, RefType>,
  arg1?: CurrencyValueOrRef<RefType>,
): Currency<RefType> {
  if (arg1 !== undefined) {
    return new Currency<RefType>(
      outputValueRefToConfig(
        arg1,
        arg0 as Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
      ) as CurrencyInitConfig<Currency, RefType>,
    );
  }
  return new Currency<RefType>(arg0 as CurrencyInitConfig<Currency, RefType>);
}

/**
 * Компонент отображения валюты.
 *
 * Представляет числовое значение с привязкой к конкретной валюте.
 * Поддерживает встроенное отображение.
 */
export class Currency<
    RefType extends NumberOutputContextRef = NumberOutputContextRef,
    PropertiesType extends CurrencyProperties = CurrencyProperties,
  >
  extends OutputComponent<DefaultInitConfigType<RefType>, PropertiesType>
  implements StandaloneComponent
{
  constructor(config: DefaultInitConfigType<RefType>) {
    super(config);
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.Currency;
  }

  /**
   * Инициализирует свойства компонента вывода текста.
   *
   * @param initValues Конфигурация инициализации.
   * @returns Объект свойств компонента.
   */
  protected initProperties(
    initValues: DefaultInitConfigType<RefType>,
  ): PropertiesType {
    return {
      ...super.initProperties(initValues),
      currency: initValues.currency,
      minIntegerDigits: initValues.minIntegerDigits,
      minFractionDigits: initValues.minFractionDigits,
      maxFractionDigits: initValues.maxFractionDigits,
    };
  }
}

export type { CurrencyInitConfig, CurrencyProperties } from "./currency.types";
