import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const mediaSetSrcMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaSetSrc),
  payload: z.object({ mediaId: z.string(), src: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
