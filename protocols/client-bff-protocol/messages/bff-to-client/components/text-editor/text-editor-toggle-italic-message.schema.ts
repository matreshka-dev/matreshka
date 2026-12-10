import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const textEditorToggleItalicMessageSchema = z.object({
  type: z.literal(BffToClientType.TextEditorToggleItalic),
  payload: componentCommandActionPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
