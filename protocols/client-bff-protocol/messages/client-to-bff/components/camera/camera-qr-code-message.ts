import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { cameraQrCodeMessageSchema } from "./camera-qr-code-message.schema";

/**
 * Сообщение от клиента к BFF: распознан QR-код на камере.
 * payload содержит строковое значение QR-кода.
 */
export type CameraQrCodeMessage = z.infer<typeof cameraQrCodeMessageSchema>;

export function createCameraQrCodeMessage(
  target: string,
  payload: string,
): CameraQrCodeMessage {
  return pingable<CameraQrCodeMessage>({
    type: ClientToBffType.CameraQrCode,
    target,
    payload,
    handlers: [],
  });
}
