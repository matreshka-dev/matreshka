import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { browserGetGeolocationMessageSchema } from "./browser-get-geolocation-message.schema";

export type BrowserGetGeolocationMessage = z.infer<
  typeof browserGetGeolocationMessageSchema
>;

export function createBrowserGetGeolocationMessage(
  target: string,
): BrowserGetGeolocationMessage {
  return pingable<BrowserGetGeolocationMessage>({
    type: BffToClientType.BrowserGetGeolocation,
    target,
  });
}
