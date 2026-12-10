import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorInsertOrderedListMessageSchema } from "./text-editor-insert-ordered-list-message.schema";

export type TextEditorInsertOrderedListMessage = z.infer<
  typeof textEditorInsertOrderedListMessageSchema
>;

export function createTextEditorInsertOrderedListMessage(
  target: string,
  payload: TextEditorInsertOrderedListMessage["payload"],
): TextEditorInsertOrderedListMessage {
  return pingable<TextEditorInsertOrderedListMessage>({
    type: BffToClientType.TextEditorInsertOrderedList,
    target,
    payload,
  });
}
