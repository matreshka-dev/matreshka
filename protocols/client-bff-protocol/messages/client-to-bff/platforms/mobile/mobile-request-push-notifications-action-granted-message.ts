import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mobileRequestPushNotificationsActionGrantedMessageSchema } from "./mobile-request-push-notifications-action-granted-message.schema";

export type MobileRequestPushNotificationsActionGrantedMessage = z.infer<
  typeof mobileRequestPushNotificationsActionGrantedMessageSchema
>;
export type MobileRequestPushNotificationsGrantedPayload =
  MobileRequestPushNotificationsActionGrantedMessage["payload"];

export function createMobileRequestPushNotificationsActionGrantedMessage(
  target: string,
  payload: MobileRequestPushNotificationsGrantedPayload,
): MobileRequestPushNotificationsActionGrantedMessage {
  return pingable<MobileRequestPushNotificationsActionGrantedMessage>({
    type: ClientToBffType.MobileRequestPushNotificationsActionGranted,
    target,
    payload,
  });
}
