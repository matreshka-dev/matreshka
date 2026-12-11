import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorJustifyCenterMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorJustifyCenter,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorJustifyCenterMessage(
  target: string,
  payload: TextEditorJustifyCenterMessage["payload"],
): TextEditorJustifyCenterMessage {
  return pingable<TextEditorJustifyCenterMessage>({
    type: BffToClientType.TextEditorJustifyCenter,
    target,
    payload,
  });
}
