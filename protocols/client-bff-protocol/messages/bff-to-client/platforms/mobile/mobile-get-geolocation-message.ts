import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileGetGeolocationMessage = Reliable<
  Targeted<Message<BffToClientType.MobileGetGeolocation>>
>;

export function createMobileGetGeolocationMessage(
  target: string,
): MobileGetGeolocationMessage {
  return pingable<MobileGetGeolocationMessage>({
    type: BffToClientType.MobileGetGeolocation,
    target,
  });
}
