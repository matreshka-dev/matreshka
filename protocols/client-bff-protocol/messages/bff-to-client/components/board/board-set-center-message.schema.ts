import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const boardSetCenterMessageSchema = z.object({
  type: z.literal(BffToClientType.BoardSetCenter),
  payload: componentCommandActionPayloadSchema.extend({
    x: z.number(),
    y: z.number(),
  }),
  ...targetedShape,
  ...reliableShape,
});
