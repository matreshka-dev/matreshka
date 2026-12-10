import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorSuperscriptMessageSchema } from "./text-editor-superscript-message.schema";

export type TextEditorSuperscriptMessage = z.infer<
  typeof textEditorSuperscriptMessageSchema
>;

export function createTextEditorSuperscriptMessage(
  target: string,
  payload: TextEditorSuperscriptMessage["payload"],
): TextEditorSuperscriptMessage {
  return pingable<TextEditorSuperscriptMessage>({
    type: BffToClientType.TextEditorSuperscript,
    target,
    payload,
  });
}
