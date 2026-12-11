import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorJustifyFullMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorJustifyFull,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorJustifyFullMessage(
  target: string,
  payload: TextEditorJustifyFullMessage["payload"],
): TextEditorJustifyFullMessage {
  return pingable<TextEditorJustifyFullMessage>({
    type: BffToClientType.TextEditorJustifyFull,
    target,
    payload,
  });
}
