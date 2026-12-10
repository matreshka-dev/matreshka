import { z } from "zod";
import type { MediaStreamConstraints } from "../../../types/media-stream-constraints";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformGetUserMediaMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformGetUserMedia),
  payload: z.object({
    streamId: z.string(),
    constraints: typed<MediaStreamConstraints>().optional(),
  }),
  ...targetedShape,
  ...reliableShape,
});
