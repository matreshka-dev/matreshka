import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import { mediaIdPayloadSchema } from "./media-id-payload.schema";

export const mediaRequestPictureInPictureMessageSchema = z.object({
  type: z.literal(BffToClientType.MediaRequestPictureInPicture),
  payload: mediaIdPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
