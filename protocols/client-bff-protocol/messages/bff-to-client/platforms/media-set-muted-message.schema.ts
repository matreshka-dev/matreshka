import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const mediaSetMutedMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaSetMuted),
  payload: z.object({ mediaId: z.string(), muted: z.boolean() }),
  ...targetedShape,
  ...reliableShape,
});
