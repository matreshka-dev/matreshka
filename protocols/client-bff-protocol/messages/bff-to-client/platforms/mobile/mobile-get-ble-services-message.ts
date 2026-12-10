import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileGetBleServicesMessageSchema } from "./mobile-get-ble-services-message.schema";

export type MobileGetBleServicesMessage = z.infer<
  typeof mobileGetBleServicesMessageSchema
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
