import type { z } from "zod";
import type { BffToClientMessage } from "./bff-to-client-message";
import { BffToClientType } from "./bff-to-client-type";
import type { componentCommandActionPayloadSchema } from "./component-command-message.schema";
import type { BoardSetCenterMessage } from "./components/board/board-set-center-message";
import type { BoardSetZoomMessage } from "./components/board/board-set-zoom-message";
import type { BoardZoomInMessage } from "./components/board/board-zoom-in-message";
import type { BoardZoomOutMessage } from "./components/board/board-zoom-out-message";
import type { CameraSwitchMessage } from "./components/camera/camera-switch-message";
import type { ComponentScrollToMessage } from "./components/component-scroll-to-message";
import type { DialogCloseMessage } from "./components/dialog/dialog-close-message";
import type { ForEachSyncComponentsMessage } from "./components/for-each/for-each-sync-components-message";
import type { MapSetCenterMessage } from "./components/map/map-set-center-message";
import type { MapSetZoomMessage } from "./components/map/map-set-zoom-message";
import type { MapZoomInMessage } from "./components/map/map-zoom-in-message";
import type { MapZoomOutMessage } from "./components/map/map-zoom-out-message";
import type { NestedItemsSyncMessage } from "./components/nested-items/nested-items-sync-message";
import type { PopoverCloseMessage } from "./components/popover/popover-close-message";
import type { TextEditorFormatBlockMessage } from "./components/text-editor/text-editor-format-block-message";
import type { TextEditorInsertHtmlMessage } from "./components/text-editor/text-editor-insert-html-message";
import type { TextEditorInsertOrderedListMessage } from "./components/text-editor/text-editor-insert-ordered-list-message";
import type { TextEditorInsertUnorderedListMessage } from "./components/text-editor/text-editor-insert-unordered-list-message";
import type { TextEditorJustifyCenterMessage } from "./components/text-editor/text-editor-justify-center-message";
import type { TextEditorJustifyFullMessage } from "./components/text-editor/text-editor-justify-full-message";
import type { TextEditorJustifyLeftMessage } from "./components/text-editor/text-editor-justify-left-message";
import type { TextEditorJustifyRightMessage } from "./components/text-editor/text-editor-justify-right-message";
import type { TextEditorRedoMessage } from "./components/text-editor/text-editor-redo-message";
import type { TextEditorSuperscriptMessage } from "./components/text-editor/text-editor-superscript-message";
import type { TextEditorToggleBoldMessage } from "./components/text-editor/text-editor-toggle-bold-message";
import type { TextEditorToggleItalicMessage } from "./components/text-editor/text-editor-toggle-italic-message";
import type { TextEditorToggleUnderlineMessage } from "./components/text-editor/text-editor-toggle-underline-message";
import type { TextEditorUndoMessage } from "./components/text-editor/text-editor-undo-message";

/** Поле correlation ack для pingable component commands (в wire — внутри `payload`). */
export type ComponentCommandActionPayload = z.infer<
  typeof componentCommandActionPayloadSchema
>;

/**
 * Лёгкая команда инстансу компонента, участвует в расчёте RTT.
 * В `target` — instance id; в `payload.actionScope` — correlation ack (`component-action-<uuid>`).
 */
export type PingableComponentCommandMessage =
  | BoardSetCenterMessage
  | BoardSetZoomMessage
  | BoardZoomInMessage
  | BoardZoomOutMessage
  | CameraSwitchMessage
  | ComponentScrollToMessage
  | DialogCloseMessage
  | MapSetCenterMessage
  | MapSetZoomMessage
  | MapZoomInMessage
  | MapZoomOutMessage
  | PopoverCloseMessage
  | TextEditorFormatBlockMessage
  | TextEditorInsertHtmlMessage
  | TextEditorInsertOrderedListMessage
  | TextEditorInsertUnorderedListMessage
  | TextEditorJustifyCenterMessage
  | TextEditorJustifyFullMessage
  | TextEditorJustifyLeftMessage
  | TextEditorJustifyRightMessage
  | TextEditorRedoMessage
  | TextEditorSuperscriptMessage
  | TextEditorToggleBoldMessage
  | TextEditorToggleItalicMessage
  | TextEditorToggleUnderlineMessage
  | TextEditorUndoMessage;

/** Команда инстансу компонента без расчёта RTT. */
export type ReliableComponentCommandMessage =
  | ForEachSyncComponentsMessage
  | NestedItemsSyncMessage;

export type ComponentCommandMessage =
  | PingableComponentCommandMessage
  | ReliableComponentCommandMessage;

export const pingableComponentCommandTypes = [
  BffToClientType.BoardSetCenter,
  BffToClientType.BoardSetZoom,
  BffToClientType.BoardZoomIn,
  BffToClientType.BoardZoomOut,
  BffToClientType.CameraSwitch,
  BffToClientType.ComponentScrollTo,
  BffToClientType.DialogClose,
  BffToClientType.MapSetCenter,
  BffToClientType.MapSetZoom,
  BffToClientType.MapZoomIn,
  BffToClientType.MapZoomOut,
  BffToClientType.PopoverClose,
  BffToClientType.TextEditorFormatBlock,
  BffToClientType.TextEditorInsertHtml,
  BffToClientType.TextEditorInsertOrderedList,
  BffToClientType.TextEditorInsertUnorderedList,
  BffToClientType.TextEditorJustifyCenter,
  BffToClientType.TextEditorJustifyFull,
  BffToClientType.TextEditorJustifyLeft,
  BffToClientType.TextEditorJustifyRight,
  BffToClientType.TextEditorRedo,
  BffToClientType.TextEditorSuperscript,
  BffToClientType.TextEditorToggleBold,
  BffToClientType.TextEditorToggleItalic,
  BffToClientType.TextEditorToggleUnderline,
  BffToClientType.TextEditorUndo,
] as const;

export const reliableComponentCommandTypes = [
  BffToClientType.ForEachSyncComponents,
  BffToClientType.NestedItemsSync,
] as const;

const componentCommandTypes: ReadonlySet<string> = new Set<string>([
  ...pingableComponentCommandTypes,
  ...reliableComponentCommandTypes,
]);

export function isComponentCommandMessage(
  message: BffToClientMessage,
): message is ComponentCommandMessage {
  return componentCommandTypes.has(message.type);
}

export function isPingableComponentCommandMessage(
  message: BffToClientMessage,
): message is PingableComponentCommandMessage {
  const payload = (message as { payload?: { actionScope?: unknown } }).payload;
  return typeof payload?.actionScope === "string";
}
