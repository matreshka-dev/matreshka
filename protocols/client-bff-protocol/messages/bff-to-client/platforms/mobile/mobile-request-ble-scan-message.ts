import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileRequestBleScanMessageSchema } from "./mobile-request-ble-scan-message.schema";

export type MobileRequestBleScanMessage = z.infer<
  typeof mobileRequestBleScanMessageSchema
>;

export type MobileRequestBleScanPayload =
  MobileRequestBleScanMessage["payload"];

export function createMobileRequestBleScanMessage(
  target: string,
  payload: MobileRequestBleScanPayload,
): MobileRequestBleScanMessage {
  return pingable<MobileRequestBleScanMessage>({
    type: BffToClientType.MobileRequestBleScan,
    target,
    payload,
  });
}
