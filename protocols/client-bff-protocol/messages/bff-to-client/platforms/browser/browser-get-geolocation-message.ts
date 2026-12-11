import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type BrowserGetGeolocationMessage = Reliable<
  Targeted<Message<BffToClientType.BrowserGetGeolocation>>
>;

export function createBrowserGetGeolocationMessage(
  target: string,
): BrowserGetGeolocationMessage {
  return pingable<BrowserGetGeolocationMessage>({
    type: BffToClientType.BrowserGetGeolocation,
    target,
  });
}
