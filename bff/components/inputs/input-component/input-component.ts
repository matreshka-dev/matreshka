import { StandaloneComponent } from "../../../core";
import { Component } from "../../base/component";
import type {
  DefaultInitConfigType,
  InputInitConfig,
  InputProperties,
} from "./input-component.types";

/**
 * Абстрактный базовый класс компонента ввода.
 *
 * @template InitConfigType Тип конфигурации инициализации.
 */
export abstract class InputComponent<
    InitConfigType extends InputInitConfig<
      unknown,
      any
    > = DefaultInitConfigType<unknown>,
    PropertiesType extends InputProperties = InputProperties,
  >
  extends Component<InitConfigType, PropertiesType>
  implements StandaloneComponent
{
  /**
   * Возвращает признак, что компонент является самостоятельным.
   * @returns Всегда true.
   */
  standalone(): true {
    return true;
  }

  /**
   * Инициализирует свойства компонента ввода.
   * @param initValues Конфигурация инициализации.
   * @returns Свойства компонента.
   */
  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      ref: initValues.ref,
    };
  }
}

export type {
  CompatibleInputRef,
  InputContextRef,
  InputInitConfig,
  InputProperties,
  StringInputContextRef,
} from "./input-component.types";
