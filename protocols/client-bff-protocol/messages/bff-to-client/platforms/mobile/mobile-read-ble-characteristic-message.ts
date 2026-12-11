import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileReadBleCharacteristicMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileReadBleCharacteristic,
      {
        deviceId: string;
        serviceId: number | string;
        characteristicId: number | string;
      }
    >
  >
>;

export type MobileReadBleCharacteristicPayload =
  MobileReadBleCharacteristicMessage["payload"];

export function createMobileReadBleCharacteristicMessage(
  target: string,
  payload: MobileReadBleCharacteristicPayload,
): MobileReadBleCharacteristicMessage {
  return pingable<MobileReadBleCharacteristicMessage>({
    type: BffToClientType.MobileReadBleCharacteristic,
    target,
    payload,
  });
}
