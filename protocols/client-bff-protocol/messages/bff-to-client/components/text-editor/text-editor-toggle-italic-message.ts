import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorToggleItalicMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorToggleItalic,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorToggleItalicMessage(
  target: string,
  payload: TextEditorToggleItalicMessage["payload"],
): TextEditorToggleItalicMessage {
  return pingable<TextEditorToggleItalicMessage>({
    type: BffToClientType.TextEditorToggleItalic,
    target,
    payload,
  });
}
