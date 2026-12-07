import { z } from "zod";

export const filePayloadSchema = z.strictObject({
  id: z.string(),
  type: z.string(),
  size: z.number(),
  name: z.string(),
  lastModified: z.number(),
  url: z.string().refine((val) => val.startsWith("blob:"), {
    message: "url must be a blob",
  }),
});
