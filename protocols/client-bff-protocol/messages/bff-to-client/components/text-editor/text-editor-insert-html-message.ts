import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type TextEditorInsertHtmlMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TextEditorInsertHtml,
      ComponentCommandActionPayload & {
        value: string;
      }
    >
  >
>;

export type TextEditorInsertHtmlPayload =
  TextEditorInsertHtmlMessage["payload"];

export function createTextEditorInsertHtmlMessage(
  target: string,
  payload: TextEditorInsertHtmlPayload,
): TextEditorInsertHtmlMessage {
  return pingable<TextEditorInsertHtmlMessage>({
    type: BffToClientType.TextEditorInsertHtml,
    target,
    payload,
  });
}
