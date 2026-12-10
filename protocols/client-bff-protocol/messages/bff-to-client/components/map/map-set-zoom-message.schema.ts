import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const mapSetZoomMessageSchema = z.object({
  type: z.literal(BffToClientType.MapSetZoom),
  payload: componentCommandActionPayloadSchema.extend({ zoom: z.number() }),
  ...targetedShape,
  ...reliableShape,
});
