import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorJustifyCenterMessageSchema } from "./text-editor-justify-center-message.schema";

export type TextEditorJustifyCenterMessage = z.infer<
  typeof textEditorJustifyCenterMessageSchema
>;

export function createTextEditorJustifyCenterMessage(
  target: string,
  payload: TextEditorJustifyCenterMessage["payload"],
): TextEditorJustifyCenterMessage {
  return pingable<TextEditorJustifyCenterMessage>({
    type: BffToClientType.TextEditorJustifyCenter,
    target,
    payload,
  });
}
