import { z } from "zod";
import type { DisplayMediaStreamOptions } from "../../../types/media-stream-constraints";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformGetDisplayMediaMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformGetDisplayMedia),
  payload: z.object({
    streamId: z.string(),
    options: typed<DisplayMediaStreamOptions>().optional(),
  }),
  ...targetedShape,
  ...reliableShape,
});
