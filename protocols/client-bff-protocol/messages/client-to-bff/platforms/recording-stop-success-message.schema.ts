import { z } from "zod";
import { MediaKind } from "../../../enums/media-kind";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

/** Результат записи: метаданные LocalFile + duration/kind. */
export const recordingStopSuccessPayloadSchema = z.object({
  id: z.string(),
  url: z.string(),
  type: z.string(),
  size: z.number(),
  name: z.string(),
  lastModified: z.number(),
  duration: z.number(),
  kind: z.enum(MediaKind),
});

export const recordingStopSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.RecordingStopSuccess),
  payload: recordingStopSuccessPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
