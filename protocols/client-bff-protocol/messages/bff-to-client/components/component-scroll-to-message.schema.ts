import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../component-command-message.schema";

export const componentScrollToMessageSchema = z.object({
  type: z.literal(BffToClientType.ComponentScrollTo),
  payload: componentCommandActionPayloadSchema.extend({
    value: z.number(),
    smooth: z.boolean().optional(),
  }),
  ...targetedShape,
  ...reliableShape,
});
