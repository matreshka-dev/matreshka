import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileRequestPushNotificationsMessageSchema } from "./mobile-request-push-notifications-message.schema";

export type MobileRequestPushNotificationsMessage = z.infer<
  typeof mobileRequestPushNotificationsMessageSchema
>;

export function createMobileRequestPushNotificationsMessage(
  target: string,
): MobileRequestPushNotificationsMessage {
  return pingable<MobileRequestPushNotificationsMessage>({
    type: BffToClientType.MobileRequestPushNotifications,
    target,
  });
}
