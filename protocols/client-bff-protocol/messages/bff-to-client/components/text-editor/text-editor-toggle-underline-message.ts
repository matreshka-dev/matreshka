import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorToggleUnderlineMessageSchema } from "./text-editor-toggle-underline-message.schema";

export type TextEditorToggleUnderlineMessage = z.infer<
  typeof textEditorToggleUnderlineMessageSchema
>;

export function createTextEditorToggleUnderlineMessage(
  target: string,
  payload: TextEditorToggleUnderlineMessage["payload"],
): TextEditorToggleUnderlineMessage {
  return pingable<TextEditorToggleUnderlineMessage>({
    type: BffToClientType.TextEditorToggleUnderline,
    target,
    payload,
  });
}
