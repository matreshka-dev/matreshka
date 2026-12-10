import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const cameraDeviceChangePayloadSchema = z.object({
  deviceId: z.string(),
});

export const cameraDeviceChangeMessageSchema = z.object({
  type: z.literal(ClientToBffType.CameraDeviceChange),
  payload: cameraDeviceChangePayloadSchema,
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
