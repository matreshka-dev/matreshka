import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import { localFileIdPayloadSchema } from "./local-file-id-payload.schema";

export const localFileDestroyMessageSchema = z.object({
  type: z.literal(BffToClientType.LocalFileDestroy),
  payload: localFileIdPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
