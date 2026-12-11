import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type TelegramMiniAppDownloadFileMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TelegramMiniAppDownloadFile,
      {
        url: string;
        filename: string;
      }
    >
  >
>;

export type TelegramMiniAppDownloadFilePayload =
  TelegramMiniAppDownloadFileMessage["payload"];

export function createTelegramMiniAppDownloadFileMessage(
  target: string,
  payload: TelegramMiniAppDownloadFilePayload,
): TelegramMiniAppDownloadFileMessage {
  return pingable<TelegramMiniAppDownloadFileMessage>({
    type: BffToClientType.TelegramMiniAppDownloadFile,
    target,
    payload,
  });
}
