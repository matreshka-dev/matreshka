import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { browserGetGeolocationSuccessMessageSchema } from "./browser-get-geolocation-success-message.schema";

export type BrowserGetGeolocationSuccessMessage = z.infer<
  typeof browserGetGeolocationSuccessMessageSchema
>;
export type BrowserGetGeolocationSuccessPayload =
  BrowserGetGeolocationSuccessMessage["payload"];

export function createBrowserGetGeolocationSuccessMessage(
  target: string,
  payload: BrowserGetGeolocationSuccessPayload,
): BrowserGetGeolocationSuccessMessage {
  return pingable<BrowserGetGeolocationSuccessMessage>({
    type: ClientToBffType.BrowserGetGeolocationSuccess,
    target,
    payload,
  });
}
