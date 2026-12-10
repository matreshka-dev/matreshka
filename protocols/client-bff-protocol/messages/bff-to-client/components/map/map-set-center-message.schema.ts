import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const mapSetCenterMessageSchema = z.object({
  type: z.literal(BffToClientType.MapSetCenter),
  payload: componentCommandActionPayloadSchema.extend({
    latitude: z.number(),
    longitude: z.number(),
    altitude: z.number().optional(),
  }),
  ...targetedShape,
  ...reliableShape,
});
