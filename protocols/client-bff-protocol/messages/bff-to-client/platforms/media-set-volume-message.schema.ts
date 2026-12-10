import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const mediaSetVolumeMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaSetVolume),
  payload: z.object({ mediaId: z.string(), volume: z.number() }),
  ...targetedShape,
  ...reliableShape,
});
