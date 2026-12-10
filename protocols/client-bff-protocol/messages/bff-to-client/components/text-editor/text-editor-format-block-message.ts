import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { textEditorFormatBlockMessageSchema } from "./text-editor-format-block-message.schema";

export type TextEditorFormatBlockMessage = z.infer<
  typeof textEditorFormatBlockMessageSchema
>;

export type TextEditorFormatBlockPayload =
  TextEditorFormatBlockMessage["payload"];

export function createTextEditorFormatBlockMessage(
  target: string,
  payload: TextEditorFormatBlockPayload,
): TextEditorFormatBlockMessage {
  return pingable<TextEditorFormatBlockMessage>({
    type: BffToClientType.TextEditorFormatBlock,
    target,
    payload,
  });
}
