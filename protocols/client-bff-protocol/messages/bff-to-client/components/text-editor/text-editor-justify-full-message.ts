import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorJustifyFullMessageSchema } from "./text-editor-justify-full-message.schema";

export type TextEditorJustifyFullMessage = z.infer<
  typeof textEditorJustifyFullMessageSchema
>;

export function createTextEditorJustifyFullMessage(
  target: string,
  payload: TextEditorJustifyFullMessage["payload"],
): TextEditorJustifyFullMessage {
  return pingable<TextEditorJustifyFullMessage>({
    type: BffToClientType.TextEditorJustifyFull,
    target,
    payload,
  });
}
