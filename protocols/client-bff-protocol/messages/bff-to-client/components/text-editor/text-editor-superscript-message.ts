import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorSuperscriptMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorSuperscript,
      ComponentCommandActionPayload
    >
  >
>;

export function createTextEditorSuperscriptMessage(
  target: string,
  payload: TextEditorSuperscriptMessage["payload"],
): TextEditorSuperscriptMessage {
  return pingable<TextEditorSuperscriptMessage>({
    type: BffToClientType.TextEditorSuperscript,
    target,
    payload,
  });
}
