import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorInsertHtmlMessageSchema } from "./text-editor-insert-html-message.schema";

export type TextEditorInsertHtmlMessage = z.infer<
  typeof textEditorInsertHtmlMessageSchema
>;

export type TextEditorInsertHtmlPayload =
  TextEditorInsertHtmlMessage["payload"];

export function createTextEditorInsertHtmlMessage(
  target: string,
  payload: TextEditorInsertHtmlPayload,
): TextEditorInsertHtmlMessage {
  return pingable<TextEditorInsertHtmlMessage>({
    type: BffToClientType.TextEditorInsertHtml,
    target,
    payload,
  });
}
