import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileGetBleServicesMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileGetBleServices,
      {
        deviceId: string;
      }
    >
  >
>;

export type MobileGetBleServicesPayload =
  MobileGetBleServicesMessage["payload"];

export function createMobileGetBleServicesMessage(
  target: string,
  payload: MobileGetBleServicesPayload,
): MobileGetBleServicesMessage {
  return pingable<MobileGetBleServicesMessage>({
    type: BffToClientType.MobileGetBleServices,
    target,
    payload,
  });
}
