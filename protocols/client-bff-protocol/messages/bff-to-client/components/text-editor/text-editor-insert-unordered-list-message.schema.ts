import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const textEditorInsertUnorderedListMessageSchema = z.object({
  type: z.literal(BffToClientType.TextEditorInsertUnorderedList),
  payload: componentCommandActionPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
