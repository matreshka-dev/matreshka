import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorJustifyRightMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorJustifyRight,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorJustifyRightMessage(
  target: string,
  payload: TextEditorJustifyRightMessage["payload"],
): TextEditorJustifyRightMessage {
  return pingable<TextEditorJustifyRightMessage>({
    type: BffToClientType.TextEditorJustifyRight,
    target,
    payload,
  });
}
