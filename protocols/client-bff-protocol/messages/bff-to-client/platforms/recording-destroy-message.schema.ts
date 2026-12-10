import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import { recordingIdPayloadSchema } from "./recording-id-payload.schema";

export const recordingDestroyMessageSchema = z.object({
  type: z.literal(BffToClientType.RecordingDestroy),
  payload: recordingIdPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
