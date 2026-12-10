import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mobileBleServicesMessageSchema } from "./mobile-ble-services-message.schema";

export type MobileBleServicesMessage = z.infer<
  typeof mobileBleServicesMessageSchema
>;
export type MobileBleServicesPayload = MobileBleServicesMessage["payload"];

export function createMobileBleServicesMessage(
  target: string,
  payload: MobileBleServicesPayload,
): MobileBleServicesMessage {
  return pingable<MobileBleServicesMessage>({
    type: ClientToBffType.MobileBleServices,
    target,
    payload,
  });
}
