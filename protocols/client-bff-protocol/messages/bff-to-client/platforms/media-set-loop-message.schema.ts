import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const mediaSetLoopMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaSetLoop),
  payload: z.object({ mediaId: z.string(), loop: z.boolean() }),
  ...targetedShape,
  ...reliableShape,
});
