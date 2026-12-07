import { TextareaResize } from "@matreshka/client-bff-protocol/enums/textarea-resize";
import { Componentable } from "../../../core";
import {
  InputInitConfig,
  InputProperties,
  StringInputContextRef,
} from "../input-component";
import type { Textarea } from "./textarea";

export type TextareaProperties = {
  placeholder?: string;
  rows?: number;
  resize?: TextareaResize;
} & InputProperties;

/**
 * Конфигурация инициализации компонента textarea.
 *
 * @property placeholder Текст-заполнитель, отображаемый в пустом поле.
 * @property rows Количество видимых строк textarea.
 * @property resize Режим изменения размера textarea.
 */
export type TextareaInitConfig<
  ComponentType extends Componentable = Textarea,
  RefType extends StringInputContextRef = StringInputContextRef,
  PropertiesType extends TextareaProperties = TextareaProperties,
> = {
  placeholder?: string;
  rows?: number;
  resize?: TextareaResize;
} & InputInitConfig<string, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends StringInputContextRef> =
  TextareaInitConfig<Textarea, RefType>;
