import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { cameraDeviceChangeMessageSchema } from "./camera-device-change-message.schema";

/**
 * Событие от клиента к BFF: активный девайс камеры изменился.
 */
export type CameraDeviceChangeMessage = z.infer<
  typeof cameraDeviceChangeMessageSchema
>;
export type CameraDeviceChangePayload = CameraDeviceChangeMessage["payload"];

export function createCameraDeviceChangeMessage(
  target: string,
  payload: CameraDeviceChangePayload,
): CameraDeviceChangeMessage {
  return pingable<CameraDeviceChangeMessage>({
    type: ClientToBffType.CameraDeviceChange,
    target,
    payload,
    handlers: [],
  });
}
