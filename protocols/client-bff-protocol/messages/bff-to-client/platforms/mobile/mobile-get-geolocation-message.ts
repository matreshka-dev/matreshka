import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileGetGeolocationMessageSchema } from "./mobile-get-geolocation-message.schema";

export type MobileGetGeolocationMessage = z.infer<
  typeof mobileGetGeolocationMessageSchema
>;

export function createMobileGetGeolocationMessage(
  target: string,
): MobileGetGeolocationMessage {
  return pingable<MobileGetGeolocationMessage>({
    type: BffToClientType.MobileGetGeolocation,
    target,
  });
}
