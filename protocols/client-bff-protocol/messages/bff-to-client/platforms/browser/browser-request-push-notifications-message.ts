import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { browserRequestPushNotificationsMessageSchema } from "./browser-request-push-notifications-message.schema";

export type BrowserRequestPushNotificationsMessage = z.infer<
  typeof browserRequestPushNotificationsMessageSchema
>;

export type BrowserRequestPushNotificationsPayload =
  BrowserRequestPushNotificationsMessage["payload"];

export function createBrowserRequestPushNotificationsMessage(
  target: string,
  payload: BrowserRequestPushNotificationsPayload,
): BrowserRequestPushNotificationsMessage {
  return pingable<BrowserRequestPushNotificationsMessage>({
    type: BffToClientType.BrowserRequestPushNotifications,
    target,
    payload,
  });
}
