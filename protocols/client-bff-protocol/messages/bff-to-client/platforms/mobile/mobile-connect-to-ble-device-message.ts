import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileConnectToBleDeviceMessageSchema } from "./mobile-connect-to-ble-device-message.schema";

export type MobileConnectToBleDeviceMessage = z.infer<
  typeof mobileConnectToBleDeviceMessageSchema
>;

export type MobileConnectToBleDevicePayload =
  MobileConnectToBleDeviceMessage["payload"];

export function createMobileConnectToBleDeviceMessage(
  target: string,
  payload: MobileConnectToBleDevicePayload,
): MobileConnectToBleDeviceMessage {
  return pingable<MobileConnectToBleDeviceMessage>({
    type: BffToClientType.MobileConnectToBleDevice,
    target,
    payload,
  });
}
