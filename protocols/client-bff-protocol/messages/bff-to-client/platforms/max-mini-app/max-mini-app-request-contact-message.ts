import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MaxMiniAppRequestContactMessage = Reliable<
  Targeted<Message<BffToClientType.MaxMiniAppRequestContact>>
>;

export function createMaxMiniAppRequestContactMessage(
  target: string,
): MaxMiniAppRequestContactMessage {
  return pingable<MaxMiniAppRequestContactMessage>({
    type: BffToClientType.MaxMiniAppRequestContact,
    target,
  });
}
