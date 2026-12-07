import { TextInputKind } from "@matreshka/client-bff-protocol/enums/text-input-kind";
import { Componentable } from "../../../core";
import {
  InputInitConfig,
  InputProperties,
  StringInputContextRef,
} from "../input-component";
import type { TextInput } from "./text-input";

/**
 * Свойства маски ввода текста.
 *
 * @property value Маска ввода, например: '9999-9999-9999-9999'
 * @property dataSymbols Символы для замены в маске, например: '9'
 * @property accept Регулярное выражение для проверки допустимых символов
 * @property size Максильное количество символов
 */
export type InputMaskProperties = {
  value: string;
  dataSymbols: string;
  accept?: string;
  size?: number;
};

export type TextInputProperties = {
  placeholder?: string;
  mask?: InputMaskProperties;
  kind?: TextInputKind;
} & InputProperties;

/**
 * Конфигурация инициализации поля ввода текста.
 * @property placeholder Текст-заполнитель.
 * @property kind Семантический вид текстового поля, который клиент
 * преобразует в `autocomplete` и `inputmode`.
 * @property mask Маска ввода с настройками форматирования.
 */
export type TextInputInitConfig<
  ComponentType extends Componentable = TextInput,
  RefType extends StringInputContextRef = StringInputContextRef,
  PropertiesType extends TextInputProperties = TextInputProperties,
> = {
  placeholder?: string;
  kind?: TextInputKind;
  mask?: InputMaskProperties;
} & InputInitConfig<string, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends StringInputContextRef> =
  TextInputInitConfig<TextInput, RefType>;
