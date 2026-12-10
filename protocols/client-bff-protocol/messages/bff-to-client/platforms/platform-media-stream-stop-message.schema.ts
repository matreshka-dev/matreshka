import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformMediaStreamStopMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformMediaStreamStop),
  payload: z.object({ streamId: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
