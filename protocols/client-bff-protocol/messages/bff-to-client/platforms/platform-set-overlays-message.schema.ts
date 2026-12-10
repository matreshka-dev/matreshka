import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformSetOverlaysMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformSetOverlays),
  payload: z.object({ overlays: z.array(z.unknown()) }),
  ...targetedShape,
  ...reliableShape,
});
