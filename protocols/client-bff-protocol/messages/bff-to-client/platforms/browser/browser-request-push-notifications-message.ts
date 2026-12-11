import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type BrowserRequestPushNotificationsMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.BrowserRequestPushNotifications,
      {
        publicKey: string;
      }
    >
  >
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
