import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorToggleBoldMessage = Reliable<
  Targeted<
    Message<BffToClientType.TextEditorToggleBold, ComponentCommandActionPayload>
  >
>;

export function createTextEditorToggleBoldMessage(
  target: string,
  payload: TextEditorToggleBoldMessage["payload"],
): TextEditorToggleBoldMessage {
  return pingable<TextEditorToggleBoldMessage>({
    type: BffToClientType.TextEditorToggleBold,
    target,
    payload,
  });
}
