import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const localFileUploadSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.LocalFileUploadSuccess),
  payload: z.object({ response: z.unknown() }),
  ...targetedShape,
  ...reliableShape,
});
