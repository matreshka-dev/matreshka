import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type BrowserOpenFileMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.BrowserOpenFile,
      {
        url: string;
      }
    >
  >
>;

export type BrowserOpenFilePayload = BrowserOpenFileMessage["payload"];

export function createBrowserOpenFileMessage(
  target: string,
  payload: BrowserOpenFilePayload,
): BrowserOpenFileMessage {
  return pingable<BrowserOpenFileMessage>({
    type: BffToClientType.BrowserOpenFile,
    target,
    payload,
  });
}
