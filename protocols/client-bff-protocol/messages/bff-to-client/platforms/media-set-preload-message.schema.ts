import { z } from "zod";
import { MediaPreload } from "../../../enums/media-preload";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const mediaSetPreloadMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaSetPreload),
  payload: z.object({ mediaId: z.string(), preload: z.enum(MediaPreload) }),
  ...targetedShape,
  ...reliableShape,
});
