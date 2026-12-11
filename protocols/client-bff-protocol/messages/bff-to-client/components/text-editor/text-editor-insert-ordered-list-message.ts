import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorInsertOrderedListMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorInsertOrderedList,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorInsertOrderedListMessage(
  target: string,
  payload: TextEditorInsertOrderedListMessage["payload"],
): TextEditorInsertOrderedListMessage {
  return pingable<TextEditorInsertOrderedListMessage>({
    type: BffToClientType.TextEditorInsertOrderedList,
    target,
    payload,
  });
}
