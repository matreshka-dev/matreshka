import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type BrowserShareMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.BrowserShare,
      {
        url?: string;
        title?: string;
        text?: string;
      }
    >
  >
>;

export type BrowserSharePayload = BrowserShareMessage["payload"];

export function createBrowserShareMessage(
  target: string,
  payload: BrowserSharePayload,
): BrowserShareMessage {
  return pingable<BrowserShareMessage>({
    type: BffToClientType.BrowserShare,
    target,
    payload,
  });
}
