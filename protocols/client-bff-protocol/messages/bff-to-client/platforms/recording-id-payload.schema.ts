import { z } from "zod";

export const recordingIdPayloadSchema = z.object({ recordingId: z.string() });
