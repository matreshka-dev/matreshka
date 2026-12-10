import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorToggleItalicMessageSchema } from "./text-editor-toggle-italic-message.schema";

export type TextEditorToggleItalicMessage = z.infer<
  typeof textEditorToggleItalicMessageSchema
>;

export function createTextEditorToggleItalicMessage(
  target: string,
  payload: TextEditorToggleItalicMessage["payload"],
): TextEditorToggleItalicMessage {
  return pingable<TextEditorToggleItalicMessage>({
    type: BffToClientType.TextEditorToggleItalic,
    target,
    payload,
  });
}
