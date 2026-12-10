import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { browserRequestPushNotificationsActionGrantedMessageSchema } from "./browser-request-push-notifications-action-granted-message.schema";

export type BrowserRequestPushNotificationsActionGrantedMessage = z.infer<
  typeof browserRequestPushNotificationsActionGrantedMessageSchema
>;
export type BrowserRequestPushNotificationsGrantedPayload =
  BrowserRequestPushNotificationsActionGrantedMessage["payload"];

export function createBrowserRequestPushNotificationsActionGrantedMessage(
  target: string,
  payload: BrowserRequestPushNotificationsGrantedPayload,
): BrowserRequestPushNotificationsActionGrantedMessage {
  return pingable<BrowserRequestPushNotificationsActionGrantedMessage>({
    type: ClientToBffType.BrowserRequestPushNotificationsActionGranted,
    target,
    payload,
  });
}
