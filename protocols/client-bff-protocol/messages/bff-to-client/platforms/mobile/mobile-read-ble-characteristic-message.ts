import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileReadBleCharacteristicMessageSchema } from "./mobile-read-ble-characteristic-message.schema";

export type MobileReadBleCharacteristicMessage = z.infer<
  typeof mobileReadBleCharacteristicMessageSchema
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
