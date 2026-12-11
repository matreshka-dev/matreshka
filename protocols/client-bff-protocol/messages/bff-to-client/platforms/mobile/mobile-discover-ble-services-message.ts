import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileDiscoverBleServicesMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileDiscoverBleServices,
      {
        deviceId: string;
      }
    >
  >
>;

export type MobileDiscoverBleServicesPayload =
  MobileDiscoverBleServicesMessage["payload"];

export function createMobileDiscoverBleServicesMessage(
  target: string,
  payload: MobileDiscoverBleServicesPayload,
): MobileDiscoverBleServicesMessage {
  return pingable<MobileDiscoverBleServicesMessage>({
    type: BffToClientType.MobileDiscoverBleServices,
    target,
    payload,
  });
}
