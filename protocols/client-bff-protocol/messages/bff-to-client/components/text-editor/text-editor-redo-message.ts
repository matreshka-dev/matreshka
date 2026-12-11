import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorRedoMessage = Reliable<
  Targeted<
    Message<BffToClientType.TextEditorRedo, ComponentCommandActionPayload>
  >
>;

export function createTextEditorRedoMessage(
  target: string,
  payload: TextEditorRedoMessage["payload"],
): TextEditorRedoMessage {
  return pingable<TextEditorRedoMessage>({
    type: BffToClientType.TextEditorRedo,
    target,
    payload,
  });
}
