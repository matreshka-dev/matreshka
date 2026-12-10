import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { type TextEditorFormatBlockMessage, createTextEditorFormatBlockMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-format-block-message';
import { type TextEditorInsertHtmlMessage, createTextEditorInsertHtmlMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-insert-html-message';
import { type TextEditorInsertOrderedListMessage, createTextEditorInsertOrderedListMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-insert-ordered-list-message';
import { type TextEditorInsertUnorderedListMessage, createTextEditorInsertUnorderedListMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-insert-unordered-list-message';
import { type TextEditorJustifyCenterMessage, createTextEditorJustifyCenterMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-justify-center-message';
import { type TextEditorJustifyFullMessage, createTextEditorJustifyFullMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-justify-full-message';
import { type TextEditorJustifyLeftMessage, createTextEditorJustifyLeftMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-justify-left-message';
import { type TextEditorJustifyRightMessage, createTextEditorJustifyRightMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-justify-right-message';
import { type TextEditorRedoMessage, createTextEditorRedoMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-redo-message';
import { type TextEditorSuperscriptMessage, createTextEditorSuperscriptMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-superscript-message';
import { type TextEditorToggleBoldMessage, createTextEditorToggleBoldMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-toggle-bold-message';
import { type TextEditorToggleItalicMessage, createTextEditorToggleItalicMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-toggle-italic-message';
import { type TextEditorToggleUnderlineMessage, createTextEditorToggleUnderlineMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-toggle-underline-message';
import { type TextEditorUndoMessage, createTextEditorUndoMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/components/text-editor/text-editor-undo-message';
import { Componentable, ComponentInstance, ContextRef } from "../../../core";
import type { ActionConfig } from "../../../core/actions/action";
import {
  textEditorFormatBlockLocal,
  textEditorInsertHtmlLocal,
  textEditorInsertOrderedListLocal,
  textEditorInsertUnorderedListLocal,
  textEditorJustifyCenterLocal,
  textEditorJustifyFullLocal,
  textEditorJustifyLeftLocal,
  textEditorJustifyRightLocal,
  textEditorRedoLocal,
  textEditorSuperscriptLocal,
  textEditorToggleBoldLocal,
  textEditorToggleItalicLocal,
  textEditorToggleUnderlineLocal,
  textEditorUndoLocal,
} from "../../../core/actions/component-local-actions";
import { ServerComponentAction } from "../../base/component";
import { InputComponent, StringInputContextRef } from "../input-component";
import type {
  DefaultInitConfigType,
  TextEditorInitConfig,
  TextEditorProperties,
} from "./text-editor.types";

export function textEditor<
  RefType extends StringInputContextRef = StringInputContextRef,
>(
  options: Omit<DefaultInitConfigType<RefType>, "ref">,
  ref: DefaultInitConfigType<RefType>["ref"],
): TextEditor<RefType>;

export function textEditor<
  RefType extends StringInputContextRef = StringInputContextRef,
>(ref: DefaultInitConfigType<RefType>["ref"]): TextEditor<RefType>;

export function textEditor<
  RefType extends StringInputContextRef = StringInputContextRef,
>(config: TextEditorInitConfig<any, RefType>): TextEditor<RefType>;

export function textEditor<
  RefType extends StringInputContextRef = StringInputContextRef,
>(
  arg0:
    | DefaultInitConfigType<RefType>["ref"]
    | Omit<DefaultInitConfigType<RefType>, "ref">
    | TextEditorInitConfig<any, RefType>,
  arg1?: DefaultInitConfigType<RefType>["ref"],
): TextEditor<RefType> {
  if (arg1 !== undefined) {
    return new TextEditor<RefType>({
      ...(arg0 as Omit<DefaultInitConfigType<RefType>, "ref">),
      ref: arg1,
    });
  }
  const single = arg0;
  if (single instanceof ContextRef) {
    return new TextEditor<RefType>({
      ref: single as unknown as DefaultInitConfigType<RefType>["ref"],
    });
  }
  return new TextEditor<RefType>(single as TextEditorInitConfig<any, RefType>);
}

/**
 * Компонент визуального текстового редактора.
 *
 * Поддерживает панель инструментов, вложенные компоненты и команды форматирования.
 */
export class TextEditor<
  RefType extends StringInputContextRef = StringInputContextRef,
  InitConfigType extends TextEditorInitConfig<
    any,
    RefType
  > = DefaultInitConfigType<RefType>,
  PropertiesType extends TextEditorProperties = TextEditorProperties,
> extends InputComponent<InitConfigType, PropertiesType> {
  readonly local = {
    insertHTML: (value: string, config?: ActionConfig) =>
      textEditorInsertHtmlLocal(this, value, config),
    toggleItalic: (config?: ActionConfig) =>
      textEditorToggleItalicLocal(this, config),
    toggleBold: (config?: ActionConfig) =>
      textEditorToggleBoldLocal(this, config),
    toggleUnderline: (config?: ActionConfig) =>
      textEditorToggleUnderlineLocal(this, config),
    undo: (config?: ActionConfig) => textEditorUndoLocal(this, config),
    redo: (config?: ActionConfig) => textEditorRedoLocal(this, config),
    superscript: (config?: ActionConfig) =>
      textEditorSuperscriptLocal(this, config),
    insertOrderedList: (config?: ActionConfig) =>
      textEditorInsertOrderedListLocal(this, config),
    insertUnorderedList: (config?: ActionConfig) =>
      textEditorInsertUnorderedListLocal(this, config),
    justifyLeft: (config?: ActionConfig) =>
      textEditorJustifyLeftLocal(this, config),
    justifyCenter: (config?: ActionConfig) =>
      textEditorJustifyCenterLocal(this, config),
    justifyRight: (config?: ActionConfig) =>
      textEditorJustifyRightLocal(this, config),
    justifyFull: (config?: ActionConfig) =>
      textEditorJustifyFullLocal(this, config),
    formatBlock: (tag: string, config?: ActionConfig) =>
      textEditorFormatBlockLocal(this, tag, config),
  };

  constructor(config: TextEditorInitConfig<any, RefType>);
  constructor(config: InitConfigType) {
    super(config);
    if (config.onSelectionChange) {
      const actions = config.onSelectionChange as unknown as
        | ServerComponentAction<Componentable, unknown>
        | ServerComponentAction<Componentable, unknown>[];
      this.bindActions("selection-change", actions);
    }
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.TextEditor;
  }

  /**
   * Вставляет HTML в редактор.
   *
   * @param value Строка HTML.
   */
  insertHTML(value: string, instances?: ComponentInstance[]) {
    const payload = { value };
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorInsertHtmlMessage(target, { ...payload, actionScope }),
    );
  }

  /**
   * Переключает курсивное начертание текста.
   */
  toggleItalic(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorToggleItalicMessage(target, { actionScope }),
    );
  }

  /**
   * Переключает полужирное начертание текста.
   */
  toggleBold(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorToggleBoldMessage(target, { actionScope }),
    );
  }

  /**
   * Переключает подчеркивание текста.
   */
  toggleUnderline(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorToggleUnderlineMessage(target, { actionScope }),
    );
  }

  /**
   * Выполняет операцию отмены последнего действия.
   */
  undo(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorUndoMessage(target, { actionScope }),
    );
  }

  /**
   * Выполняет операцию повтора последнего отмененного действия.
   */
  redo(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorRedoMessage(target, { actionScope }),
    );
  }

  /**
   * Применяет формат верхнего индекса к выделенному тексту.
   */
  superscript(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorSuperscriptMessage(target, { actionScope }),
    );
  }

  /**
   * Вставляет нумерованный список.
   */
  insertOrderedList(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorInsertOrderedListMessage(target, { actionScope }),
    );
  }

  /**
   * Вставляет маркированный список.
   */
  insertUnorderedList(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorInsertUnorderedListMessage(target, { actionScope }),
    );
  }

  /**
   * Выравнивает текст по левому краю.
   */
  justifyLeft(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorJustifyLeftMessage(target, { actionScope }),
    );
  }

  /**
   * Выравнивает текст по центру.
   */
  justifyCenter(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorJustifyCenterMessage(target, { actionScope }),
    );
  }

  /**
   * Выравнивает текст по правому краю.
   */
  justifyRight(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorJustifyRightMessage(target, { actionScope }),
    );
  }

  /**
   * Выравнивает текст по ширине.
   */
  justifyFull(instances?: ComponentInstance[]) {
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorJustifyFullMessage(target, { actionScope }),
    );
  }

  /**
   * Форматирует блок с указанным тегом.
   *
   * @param tag Тег HTML для форматирования блока.
   */
  formatBlock(tag: string, instances?: ComponentInstance[]) {
    const payload = { tag };
    return this.dispatchComponentCommand(
      instances,
      (target, actionScope) =>
        createTextEditorFormatBlockMessage(target, { ...payload, actionScope }),
    );
  }
}

export type {
  TextEditorInitConfig,
  TextEditorProperties,
} from "./text-editor.types";
