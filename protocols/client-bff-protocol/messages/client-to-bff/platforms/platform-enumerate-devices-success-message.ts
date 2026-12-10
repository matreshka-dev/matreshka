import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type {
  platformEnumerateDevicesSuccessMessageSchema,
  platformEnumeratedDeviceKindSchema,
  platformEnumeratedDeviceSchema,
} from "./platform-enumerate-devices-success-message.schema";

export type PlatformEnumeratedDeviceKind = z.infer<
  typeof platformEnumeratedDeviceKindSchema
>;
export type PlatformEnumeratedDevice = z.infer<
  typeof platformEnumeratedDeviceSchema
>;

export type PlatformEnumerateDevicesSuccessMessage = z.infer<
  typeof platformEnumerateDevicesSuccessMessageSchema
>;
export type PlatformEnumerateDevicesSuccessPayload =
  PlatformEnumerateDevicesSuccessMessage["payload"];

export function createPlatformEnumerateDevicesSuccessMessage(
  target: string,
  payload: PlatformEnumerateDevicesSuccessPayload,
): PlatformEnumerateDevicesSuccessMessage {
  return pingable<PlatformEnumerateDevicesSuccessMessage>({
    type: ClientToBffType.PlatformEnumerateDevicesSuccess,
    target,
    payload,
  });
}
