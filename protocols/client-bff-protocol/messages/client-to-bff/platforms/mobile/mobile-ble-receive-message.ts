import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mobileBleReceiveMessageSchema } from "./mobile-ble-receive-message.schema";

export type MobileBleReceiveMessage = z.infer<
  typeof mobileBleReceiveMessageSchema
>;

export function createMobileBleReceiveMessage(
  target: string,
  payload: MobileBleReceiveMessage["payload"],
): MobileBleReceiveMessage {
  return pingable<MobileBleReceiveMessage>({
    type: ClientToBffType.MobileBleReceive,
    target,
    payload,
  });
}
