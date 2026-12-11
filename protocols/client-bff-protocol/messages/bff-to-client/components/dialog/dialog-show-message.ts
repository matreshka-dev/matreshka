import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { DialogConfig } from "../../../../types/dialog-config";

export type DialogShowMessage = Reliable<
  Targeted<Message<BffToClientType.DialogShow, DialogConfig>>
>;

export function createDialogShowMessage(
  target: string,
  payload: DialogShowMessage["payload"],
): DialogShowMessage {
  return pingable<DialogShowMessage>({
    type: BffToClientType.DialogShow,
    target,
    payload,
  });
}
