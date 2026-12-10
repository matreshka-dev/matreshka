import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import { mediaIdPayloadSchema } from "./media-id-payload.schema";

export const mediaDestroyMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaDestroy),
  payload: mediaIdPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
