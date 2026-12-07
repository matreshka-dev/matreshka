import { MediaKind } from "@matreshka/client-bff-protocol/enums/media-kind";
import { z } from "zod";

export const localFileInitSchema = z.strictObject({
  id: z.string(),
  url: z.string().refine((val) => val.startsWith("blob:"), {
    message: "url must be a blob",
  }),
  type: z.string(),
  size: z.number(),
  name: z.string(),
  lastModified: z.number(),
  duration: z.number().optional(),
  kind: z.enum(MediaKind).optional(),
});
