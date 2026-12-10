import { z } from "zod";

export const mediaIdPayloadSchema = z.object({ mediaId: z.string() });
