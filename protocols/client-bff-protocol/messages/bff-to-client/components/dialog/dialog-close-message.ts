import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type DialogCloseMessage = Reliable<
  Targeted<Message<BffToClientType.DialogClose, ComponentCommandActionPayload>>
>;

export function createDialogCloseMessage(
  target: string,
  payload: DialogCloseMessage["payload"],
): DialogCloseMessage {
  return pingable<DialogCloseMessage>({
    type: BffToClientType.DialogClose,
    target,
    payload,
  });
}
