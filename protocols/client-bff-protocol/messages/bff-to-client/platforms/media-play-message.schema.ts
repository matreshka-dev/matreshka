import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import { mediaIdPayloadSchema } from "./media-id-payload.schema";

export const mediaPlayMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaPlay),
  payload: mediaIdPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
