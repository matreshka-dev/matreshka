import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorJustifyRightMessageSchema } from "./text-editor-justify-right-message.schema";

export type TextEditorJustifyRightMessage = z.infer<
  typeof textEditorJustifyRightMessageSchema
>;

export function createTextEditorJustifyRightMessage(
  target: string,
  payload: TextEditorJustifyRightMessage["payload"],
): TextEditorJustifyRightMessage {
  return pingable<TextEditorJustifyRightMessage>({
    type: BffToClientType.TextEditorJustifyRight,
    target,
    payload,
  });
}
