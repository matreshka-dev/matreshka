import { z } from "zod";

export const localFileIdPayloadSchema = z.object({ fileId: z.string() });
