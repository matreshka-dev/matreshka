import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorInsertUnorderedListMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorInsertUnorderedList,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorInsertUnorderedListMessage(
  target: string,
  payload: TextEditorInsertUnorderedListMessage["payload"],
): TextEditorInsertUnorderedListMessage {
  return pingable<TextEditorInsertUnorderedListMessage>({
    type: BffToClientType.TextEditorInsertUnorderedList,
    target,
    payload,
  });
}
