import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorUndoMessageSchema } from "./text-editor-undo-message.schema";

export type TextEditorUndoMessage = z.infer<typeof textEditorUndoMessageSchema>;

export function createTextEditorUndoMessage(
  target: string,
  payload: TextEditorUndoMessage["payload"],
): TextEditorUndoMessage {
  return pingable<TextEditorUndoMessage>({
    type: BffToClientType.TextEditorUndo,
    target,
    payload,
  });
}
