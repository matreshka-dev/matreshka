import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const textEditorInsertHtmlMessageSchema = z.object({
  type: z.literal(BffToClientType.TextEditorInsertHtml),
  payload: componentCommandActionPayloadSchema.extend({ value: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
