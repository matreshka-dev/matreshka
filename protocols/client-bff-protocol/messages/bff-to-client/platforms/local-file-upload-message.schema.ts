import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const localFileUploadMessageSchema = z.object({
  type: z.literal(BffToClientType.LocalFileUpload),
  payload: z.object({
    fileId: z.string(),
    url: z.string(),
    fieldName: z.string().optional(),
    headers: z.record(z.string(), z.string()).optional(),
    fields: z.record(z.string(), z.string()).optional(),
  }),
  ...targetedShape,
  ...reliableShape,
});
