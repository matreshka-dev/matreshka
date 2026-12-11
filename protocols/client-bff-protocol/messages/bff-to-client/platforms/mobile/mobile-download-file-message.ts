import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileDownloadFileMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileDownloadFile,
      {
        url: string;
        filename: string;
      }
    >
  >
>;

export type MobileDownloadFilePayload = MobileDownloadFileMessage["payload"];

export function createMobileDownloadFileMessage(
  target: string,
  payload: MobileDownloadFilePayload,
): MobileDownloadFileMessage {
  return pingable<MobileDownloadFileMessage>({
    type: BffToClientType.MobileDownloadFile,
    target,
    payload,
  });
}
