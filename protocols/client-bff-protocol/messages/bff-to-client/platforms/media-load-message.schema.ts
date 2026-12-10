import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import { mediaIdPayloadSchema } from "./media-id-payload.schema";

export const mediaLoadMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaLoad),
  payload: mediaIdPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
