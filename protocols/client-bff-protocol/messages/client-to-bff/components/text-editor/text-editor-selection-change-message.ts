import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { textEditorSelectionChangeMessageSchema } from "./text-editor-selection-change-message.schema";

/**
 * Событие от клиента к BFF: изменился выделенный текст в text-editor.
 */
export type TextEditorSelectionChangeMessage = z.infer<
  typeof textEditorSelectionChangeMessageSchema
>;

export function createTextEditorSelectionChangeMessage(
  target: string,
  payload: string,
): TextEditorSelectionChangeMessage {
  return pingable<TextEditorSelectionChangeMessage>({
    type: ClientToBffType.TextEditorSelectionChange,
    target,
    payload,
    handlers: [],
  });
}
