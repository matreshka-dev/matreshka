import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorToggleBoldMessageSchema } from "./text-editor-toggle-bold-message.schema";

export type TextEditorToggleBoldMessage = z.infer<
  typeof textEditorToggleBoldMessageSchema
>;

export function createTextEditorToggleBoldMessage(
  target: string,
  payload: TextEditorToggleBoldMessage["payload"],
): TextEditorToggleBoldMessage {
  return pingable<TextEditorToggleBoldMessage>({
    type: BffToClientType.TextEditorToggleBold,
    target,
    payload,
  });
}
