import { z } from "zod";
import { MediaKind } from "../../../enums/media-kind";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const platformMediaStreamTrackInfoSchema = z.object({
  kind: z.enum(MediaKind),
  label: z.string().optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
});

export const platformMediaStreamSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.PlatformMediaStreamSuccess),
  payload: z.object({
    streamId: z.string(),
    tracks: z.array(platformMediaStreamTrackInfoSchema),
  }),
  ...targetedShape,
  ...reliableShape,
});
