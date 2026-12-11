import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileConnectToBleDeviceMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileConnectToBleDevice,
      {
        deviceId: string;
        disconnectNotifyTarget: string;
      }
    >
  >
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
