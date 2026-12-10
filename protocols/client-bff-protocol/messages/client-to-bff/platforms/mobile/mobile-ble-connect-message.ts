import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mobileBleConnectMessageSchema } from "./mobile-ble-connect-message.schema";

export type MobileBleConnectMessage = z.infer<
  typeof mobileBleConnectMessageSchema
>;

export function createMobileBleConnectMessage(
  target: string,
): MobileBleConnectMessage {
  return pingable<MobileBleConnectMessage>({
    type: ClientToBffType.MobileBleConnect,
    target,
  });
}
