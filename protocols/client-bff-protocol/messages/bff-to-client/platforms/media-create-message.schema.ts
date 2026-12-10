import { z } from "zod";
import { MediaCrossOrigin } from "../../../enums/media-cross-origin";
import { MediaKind } from "../../../enums/media-kind";
import { MediaPreload } from "../../../enums/media-preload";
import type { ServerComponentInteraction } from "../../../types/server-component-interaction";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const mediaCreateMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaCreate),
  payload: z.object({
    mediaId: z.string(),
    kind: z.enum(MediaKind),
    config: z.object({
      src: z.string().optional(),
      volume: z.number().optional(),
      muted: z.boolean().optional(),
      loop: z.boolean().optional(),
      playbackRate: z.number().optional(),
      preload: z.enum(MediaPreload).optional(),
      crossOrigin: z.enum(MediaCrossOrigin).optional(),
      autoplay: z.boolean().optional(),
    }),
    interactions: z.record(
      z.string(),
      z.array(typed<ServerComponentInteraction>()),
    ),
  }),
  ...targetedShape,
  ...reliableShape,
});
