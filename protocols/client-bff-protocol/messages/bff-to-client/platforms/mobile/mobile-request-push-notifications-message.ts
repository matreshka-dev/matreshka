import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileRequestPushNotificationsMessage = Reliable<
  Targeted<Message<BffToClientType.MobileRequestPushNotifications>>
>;

export function createMobileRequestPushNotificationsMessage(
  target: string,
): MobileRequestPushNotificationsMessage {
  return pingable<MobileRequestPushNotificationsMessage>({
    type: BffToClientType.MobileRequestPushNotifications,
    target,
  });
}
