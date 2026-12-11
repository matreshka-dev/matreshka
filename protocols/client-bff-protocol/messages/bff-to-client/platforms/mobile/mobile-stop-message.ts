import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileStopMessage = Reliable<
  Targeted<Message<BffToClientType.MobileStop>>
>;

export function createMobileStopMessage(target: string): MobileStopMessage {
  return pingable<MobileStopMessage>({
    type: BffToClientType.MobileStop,
    target,
  });
}
