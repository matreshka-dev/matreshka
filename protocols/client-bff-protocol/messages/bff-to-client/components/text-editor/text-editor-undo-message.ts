import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorUndoMessage = Reliable<
  Targeted<
    Message<BffToClientType.TextEditorUndo, ComponentCommandActionPayload>
  >
>;

export function createTextEditorUndoMessage(
  target: string,
  payload: TextEditorUndoMessage["payload"],
): TextEditorUndoMessage {
  return pingable<TextEditorUndoMessage>({
    type: BffToClientType.TextEditorUndo,
    target,
    payload,
  });
}
