import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const localFileUploadProgressMessageSchema = z.object({
  type: z.literal(ClientToBffType.LocalFileUploadProgress),
  payload: z.object({ progress: z.number() }),
  ...targetedShape,
  ...reliableShape,
});
