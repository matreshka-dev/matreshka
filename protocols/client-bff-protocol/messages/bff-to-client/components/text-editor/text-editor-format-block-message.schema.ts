import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const textEditorFormatBlockMessageSchema = z.object({
  type: z.literal(BffToClientType.TextEditorFormatBlock),
  payload: componentCommandActionPayloadSchema.extend({ tag: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
