import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const mediaSetPlaybackRateMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaSetPlaybackRate),
  payload: z.object({ mediaId: z.string(), playbackRate: z.number() }),
  ...targetedShape,
  ...reliableShape,
});
