import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorFormatBlockMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorFormatBlock,
      ComponentCommandActionPayload & {
        tag: string;
      }
    >
  >
>;

export type TextEditorFormatBlockPayload =
  TextEditorFormatBlockMessage["payload"];

export function createTextEditorFormatBlockMessage(
  target: string,
  payload: TextEditorFormatBlockPayload,
): TextEditorFormatBlockMessage {
  return pingable<TextEditorFormatBlockMessage>({
    type: BffToClientType.TextEditorFormatBlock,
    target,
    payload,
  });
}
