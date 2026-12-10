import type { ClientToBffMessage } from "../client-to-bff-message";
import { ClientToBffType } from "../client-to-bff-type";
import type { ErrorMessage } from "../error-message";
import type { BoardCenterChangeMessage } from "./board/board-center-change-message";
import type { BoardZoomChangeMessage } from "./board/board-zoom-change-message";
import type { CameraDeviceChangeMessage } from "./camera/camera-device-change-message";
import type { CameraQrCodeMessage } from "./camera/camera-qr-code-message";
import type { ComponentClickMessage } from "./component-click-message";
import type { ComponentEnterMessage } from "./component-enter-message";
import type { ComponentHideMessage } from "./component-hide-message";
import type { ComponentKeyDownMessage } from "./component-keydown-message";
import type { ComponentLeaveMessage } from "./component-leave-message";
import type { ComponentMouseEnterMessage } from "./component-mouseenter-message";
import type { ComponentMouseLeaveMessage } from "./component-mouseleave-message";
import type { ComponentResizeMessage } from "./component-resize-message";
import type { ComponentScrollMessage } from "./component-scroll-message";
import type { ComponentShowMessage } from "./component-show-message";
import type { FilePickerSelectMessage } from "./file-picker/file-picker-select-message";
import type { FormSubmitMessage } from "./form/form-submit-message";
import type { MapCenterChangeMessage } from "./map/map-center-change-message";
import type { MapZoomChangeMessage } from "./map/map-zoom-change-message";
import type { TextEditorSelectionChangeMessage } from "./text-editor/text-editor-selection-change-message";

/** Тип события взаимодействия (ключ `interactions` на BFF) по `type` сообщения. */
export const componentInteractionEventType = {
  [ClientToBffType.Error]: "error",
  [ClientToBffType.BoardCenterChange]: "center-change",
  [ClientToBffType.BoardZoomChange]: "zoom-change",
  [ClientToBffType.CameraDeviceChange]: "device-change",
  [ClientToBffType.CameraQrCode]: "qr-code",
  [ClientToBffType.ComponentClick]: "click",
  [ClientToBffType.ComponentEnter]: "enter",
  [ClientToBffType.ComponentHide]: "hide",
  [ClientToBffType.ComponentLeave]: "leave",
  [ClientToBffType.ComponentMouseEnter]: "mouseenter",
  [ClientToBffType.ComponentMouseLeave]: "mouseleave",
  [ClientToBffType.ComponentShow]: "show",
  [ClientToBffType.ComponentKeyDown]: "keydown",
  [ClientToBffType.ComponentScroll]: "scroll",
  [ClientToBffType.ComponentResize]: "resize",
  [ClientToBffType.FilePickerSelect]: "select",
  [ClientToBffType.FormSubmit]: "submit",
  [ClientToBffType.MapCenterChange]: "center-change",
  [ClientToBffType.MapZoomChange]: "zoom-change",
  [ClientToBffType.TextEditorSelectionChange]: "selection-change",
} as const satisfies Partial<Record<ClientToBffType, string>>;

export type ComponentInteractionMessage =
  | ErrorMessage
  | BoardCenterChangeMessage
  | BoardZoomChangeMessage
  | CameraDeviceChangeMessage
  | CameraQrCodeMessage
  | ComponentClickMessage
  | ComponentEnterMessage
  | ComponentHideMessage
  | ComponentLeaveMessage
  | ComponentMouseEnterMessage
  | ComponentMouseLeaveMessage
  | ComponentShowMessage
  | ComponentKeyDownMessage
  | ComponentScrollMessage
  | ComponentResizeMessage
  | FilePickerSelectMessage
  | FormSubmitMessage
  | MapCenterChangeMessage
  | MapZoomChangeMessage
  | TextEditorSelectionChangeMessage;

export function isComponentInteractionMessage(
  message: ClientToBffMessage,
): message is ComponentInteractionMessage {
  return message.type in componentInteractionEventType;
}

export function getEventType(message: ComponentInteractionMessage): string {
  return componentInteractionEventType[message.type];
}
