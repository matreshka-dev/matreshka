import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const mediaSeekMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaSeek),
  payload: z.object({ mediaId: z.string(), time: z.number() }),
  ...targetedShape,
  ...reliableShape,
});
