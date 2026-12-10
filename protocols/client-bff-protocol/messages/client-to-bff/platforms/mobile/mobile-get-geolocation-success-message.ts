import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mobileGetGeolocationSuccessMessageSchema } from "./mobile-get-geolocation-success-message.schema";

export type MobileGetGeolocationSuccessMessage = z.infer<
  typeof mobileGetGeolocationSuccessMessageSchema
>;
export type MobileGetGeolocationSuccessPayload =
  MobileGetGeolocationSuccessMessage["payload"];

export function createMobileGetGeolocationSuccessMessage(
  target: string,
  payload: MobileGetGeolocationSuccessPayload,
): MobileGetGeolocationSuccessMessage {
  return pingable<MobileGetGeolocationSuccessMessage>({
    type: ClientToBffType.MobileGetGeolocationSuccess,
    target,
    payload,
  });
}
