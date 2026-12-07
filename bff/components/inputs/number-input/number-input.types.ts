import { Componentable } from "../../../core";
import {
  InputContextRef,
  InputInitConfig,
  InputProperties,
} from "../input-component";
import type { NumberInput } from "./number-input";

export type NumberInputProperties = {
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
} & InputProperties;

/** Ссылка контекста для {@link NumberInput}. */
export type NumberInputContextRef = InputContextRef<number>;

/**
 * Конфигурация инициализации компонента ввода числа.
 */
export type NumberInputInitConfig<
  ComponentType extends Componentable = NumberInput,
  RefType extends NumberInputContextRef = NumberInputContextRef,
  PropertiesType extends NumberInputProperties = NumberInputProperties,
> = {
  /**
   * Текст-заполнитель, отображаемый в поле ввода.
   */
  placeholder?: string;

  /**
   * Минимально допустимое значение.
   */
  min?: number;

  /**
   * Максимально допустимое значение.
   */
  max?: number;

  /**
   * Шаг изменения значения.
   */
  step?: number;
} & InputInitConfig<number, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends NumberInputContextRef> =
  NumberInputInitConfig<NumberInput, RefType>;
