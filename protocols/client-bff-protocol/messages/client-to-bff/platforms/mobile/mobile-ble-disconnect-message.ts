import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mobileBleDisconnectMessageSchema } from "./mobile-ble-disconnect-message.schema";

export type MobileBleDisconnectMessage = z.infer<
  typeof mobileBleDisconnectMessageSchema
>;

export function createMobileBleDisconnectMessage(
  target: string,
): MobileBleDisconnectMessage {
  return pingable<MobileBleDisconnectMessage>({
    type: ClientToBffType.MobileBleDisconnect,
    target,
    payload: {},
  });
}
