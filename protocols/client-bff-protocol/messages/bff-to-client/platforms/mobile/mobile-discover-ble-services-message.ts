import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileDiscoverBleServicesMessageSchema } from "./mobile-discover-ble-services-message.schema";

export type MobileDiscoverBleServicesMessage = z.infer<
  typeof mobileDiscoverBleServicesMessageSchema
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
