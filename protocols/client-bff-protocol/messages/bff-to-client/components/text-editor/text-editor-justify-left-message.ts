import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorJustifyLeftMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorJustifyLeft,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorJustifyLeftMessage(
  target: string,
  payload: TextEditorJustifyLeftMessage["payload"],
): TextEditorJustifyLeftMessage {
  return pingable<TextEditorJustifyLeftMessage>({
    type: BffToClientType.TextEditorJustifyLeft,
    target,
    payload,
  });
}
