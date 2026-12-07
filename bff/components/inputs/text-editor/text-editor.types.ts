import { Componentable } from "../../../core";
import { ServerComponentAction } from "../../base/component";
import {
  InputInitConfig,
  InputProperties,
  StringInputContextRef,
} from "../input-component";
import type { TextEditor } from "./text-editor";

/**
 * Свойства компонента текстового редактора.
 */
export type TextEditorProperties = InputProperties;

/**
 * Конфигурация инициализации текстового редактора.
 */
export type TextEditorInitConfig<
  ComponentType extends Componentable = TextEditor,
  RefType extends StringInputContextRef = StringInputContextRef,
  PropertiesType extends TextEditorProperties = TextEditorProperties,
> = InputInitConfig<string, ComponentType, RefType, PropertiesType> & {
  /**
   * Событие: изменился выделенный текст в редакторе.
   */
  onSelectionChange?:
    | ServerComponentAction<ComponentType, string>
    | ServerComponentAction<ComponentType, string>[];
};

export type DefaultInitConfigType<RefType extends StringInputContextRef> =
  TextEditorInitConfig<TextEditor, RefType>;
