import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const boardSetZoomMessageSchema = z.object({
  type: z.literal(BffToClientType.BoardSetZoom),
  payload: componentCommandActionPayloadSchema.extend({ zoom: z.number() }),
  ...targetedShape,
  ...reliableShape,
});
