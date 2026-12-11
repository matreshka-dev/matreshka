import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type BrowserDownloadCsvContentMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.BrowserDownloadCsvContent,
      {
        filename: string;
        content: string[][];
      }
    >
  >
>;

export type BrowserDownloadCsvContentPayload =
  BrowserDownloadCsvContentMessage["payload"];

export function createBrowserDownloadCsvContentMessage(
  target: string,
  payload: BrowserDownloadCsvContentPayload,
): BrowserDownloadCsvContentMessage {
  return pingable<BrowserDownloadCsvContentMessage>({
    type: BffToClientType.BrowserDownloadCsvContent,
    target,
    payload,
  });
}
