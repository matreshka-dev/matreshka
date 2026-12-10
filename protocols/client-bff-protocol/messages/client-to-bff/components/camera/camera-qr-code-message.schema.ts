import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const cameraQrCodeMessageSchema = z.object({
  type: z.literal(ClientToBffType.CameraQrCode),
  payload: z.string(),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
