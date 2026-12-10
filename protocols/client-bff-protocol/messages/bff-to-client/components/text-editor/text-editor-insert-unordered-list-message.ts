import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorInsertUnorderedListMessageSchema } from "./text-editor-insert-unordered-list-message.schema";

export type TextEditorInsertUnorderedListMessage = z.infer<
  typeof textEditorInsertUnorderedListMessageSchema
>;

export function createTextEditorInsertUnorderedListMessage(
  target: string,
  payload: TextEditorInsertUnorderedListMessage["payload"],
): TextEditorInsertUnorderedListMessage {
  return pingable<TextEditorInsertUnorderedListMessage>({
    type: BffToClientType.TextEditorInsertUnorderedList,
    target,
    payload,
  });
}
