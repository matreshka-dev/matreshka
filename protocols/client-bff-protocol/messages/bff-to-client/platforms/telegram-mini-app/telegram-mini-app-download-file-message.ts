import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { telegramMiniAppDownloadFileMessageSchema } from "./telegram-mini-app-download-file-message.schema";

export type TelegramMiniAppDownloadFileMessage = z.infer<
  typeof telegramMiniAppDownloadFileMessageSchema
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
