import type { z } from "zod";
import type { recordingIdPayloadSchema } from "./recording-id-payload.schema";

export type RecordingIdPayload = z.infer<typeof recordingIdPayloadSchema>;
