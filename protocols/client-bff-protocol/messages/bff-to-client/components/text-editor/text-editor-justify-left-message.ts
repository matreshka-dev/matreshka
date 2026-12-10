import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorJustifyLeftMessageSchema } from "./text-editor-justify-left-message.schema";

export type TextEditorJustifyLeftMessage = z.infer<
  typeof textEditorJustifyLeftMessageSchema
>;

export function createTextEditorJustifyLeftMessage(
  target: string,
  payload: TextEditorJustifyLeftMessage["payload"],
): TextEditorJustifyLeftMessage {
  return pingable<TextEditorJustifyLeftMessage>({
    type: BffToClientType.TextEditorJustifyLeft,
    target,
    payload,
  });
}
