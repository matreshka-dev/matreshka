import { z } from "zod";
import type { ServerComponentInteraction } from "../../../types/server-component-interaction";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const recordingCreateMessageSchema = z.object({
  type: z.literal(BffToClientType.RecordingCreate),
  payload: z.object({
    recordingId: z.string(),
    streamIds: z.array(z.string()),
    mimeType: z.string().optional(),
    interactions: z.record(
      z.string(),
      z.array(typed<ServerComponentInteraction>()),
    ),
  }),
  ...targetedShape,
  ...reliableShape,
});
