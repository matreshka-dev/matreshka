import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const textEditorJustifyFullMessageSchema = z.object({
  type: z.literal(BffToClientType.TextEditorJustifyFull),
  payload: componentCommandActionPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
