import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type BrowserDownloadFileMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.BrowserDownloadFile,
      {
        url: string;
        filename: string;
      }
    >
  >
>;

export type BrowserDownloadFilePayload = BrowserDownloadFileMessage["payload"];

export function createBrowserDownloadFileMessage(
  target: string,
  payload: BrowserDownloadFilePayload,
): BrowserDownloadFileMessage {
  return pingable<BrowserDownloadFileMessage>({
    type: BffToClientType.BrowserDownloadFile,
    target,
    payload,
  });
}
