import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mobileBleValueMessageSchema } from "./mobile-ble-value-message.schema";

export type MobileBleValueMessage = z.infer<typeof mobileBleValueMessageSchema>;
export type MobileBleValuePayload = MobileBleValueMessage["payload"];

export function createMobileBleValueMessage(
  target: string,
  payload: MobileBleValuePayload,
): MobileBleValueMessage {
  return pingable<MobileBleValueMessage>({
    type: ClientToBffType.MobileBleValue,
    target,
    payload,
  });
}
