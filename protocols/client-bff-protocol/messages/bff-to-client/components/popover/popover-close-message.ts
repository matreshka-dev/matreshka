import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type PopoverCloseMessage = Reliable<
  Targeted<Message<BffToClientType.PopoverClose, ComponentCommandActionPayload>>
>;

export function createPopoverCloseMessage(
  target: string,
  payload: PopoverCloseMessage["payload"],
): PopoverCloseMessage {
  return pingable<PopoverCloseMessage>({
    type: BffToClientType.PopoverClose,
    target,
    payload,
  });
}
