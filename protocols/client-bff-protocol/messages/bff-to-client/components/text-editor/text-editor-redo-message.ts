import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorRedoMessageSchema } from "./text-editor-redo-message.schema";

export type TextEditorRedoMessage = z.infer<typeof textEditorRedoMessageSchema>;

export function createTextEditorRedoMessage(
  target: string,
  payload: TextEditorRedoMessage["payload"],
): TextEditorRedoMessage {
  return pingable<TextEditorRedoMessage>({
    type: BffToClientType.TextEditorRedo,
    target,
    payload,
  });
}
