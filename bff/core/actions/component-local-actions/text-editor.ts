import type { Componentable } from "../../types/componentable";
import type { ActionConfig } from "../action";
import type { LocalAction } from "../local-action";
import { ComponentLocalAction } from "./base";

export abstract class TextEditorLocalAction extends ComponentLocalAction {}

class TextEditorCommandLocalAction extends TextEditorLocalAction {
  constructor(
    component: Componentable,
    private readonly command: string,
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return `component-local-text-editor-${this.command}`;
  }

  payload(): object {
    return this.targetPayload();
  }
}

function textEditorCommandLocal(
  component: Componentable,
  command: string,
  config?: ActionConfig,
): TextEditorCommandLocalAction {
  return new TextEditorCommandLocalAction(component, command, config);
}

export class TextEditorInsertHtmlLocalAction extends TextEditorLocalAction {
  constructor(
    component: Componentable,
    private readonly value: string,
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return "component-local-text-editor-insert-html";
  }

  payload(): object {
    return { ...this.targetPayload(), value: this.value };
  }
}

export function textEditorInsertHtmlLocal(
  component: Componentable,
  value: string,
  config?: ActionConfig,
): TextEditorInsertHtmlLocalAction {
  return new TextEditorInsertHtmlLocalAction(component, value, config);
}

export class TextEditorFormatBlockLocalAction extends TextEditorLocalAction {
  constructor(
    component: Componentable,
    private readonly tag: string,
    config?: ActionConfig,
  ) {
    super(component, config);
  }

  class(): string {
    return "component-local-text-editor-format-block";
  }

  payload(): object {
    return { ...this.targetPayload(), tag: this.tag };
  }
}

export function textEditorFormatBlockLocal(
  component: Componentable,
  tag: string,
  config?: ActionConfig,
): TextEditorFormatBlockLocalAction {
  return new TextEditorFormatBlockLocalAction(component, tag, config);
}

export function textEditorToggleItalicLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "toggle-italic", config);
}

export function textEditorToggleBoldLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "toggle-bold", config);
}

export function textEditorToggleUnderlineLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "toggle-underline", config);
}

export function textEditorUndoLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "undo", config);
}

export function textEditorRedoLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "redo", config);
}

export function textEditorSuperscriptLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "superscript", config);
}

export function textEditorInsertOrderedListLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "insert-ordered-list", config);
}

export function textEditorInsertUnorderedListLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "insert-unordered-list", config);
}

export function textEditorJustifyLeftLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "justify-left", config);
}

export function textEditorJustifyCenterLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "justify-center", config);
}

export function textEditorJustifyRightLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "justify-right", config);
}

export function textEditorJustifyFullLocal(
  component: Componentable,
  config?: ActionConfig,
): LocalAction {
  return textEditorCommandLocal(component, "justify-full", config);
}
