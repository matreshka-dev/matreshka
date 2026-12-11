import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorToggleUnderlineMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorToggleUnderline,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorToggleUnderlineMessage(
  target: string,
  payload: TextEditorToggleUnderlineMessage["payload"],
): TextEditorToggleUnderlineMessage {
  return pingable<TextEditorToggleUnderlineMessage>({
    type: BffToClientType.TextEditorToggleUnderline,
    target,
    payload,
  });
}
