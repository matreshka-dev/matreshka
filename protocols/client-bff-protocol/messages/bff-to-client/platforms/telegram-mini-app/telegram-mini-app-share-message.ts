import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { telegramMiniAppShareMessageSchema } from "./telegram-mini-app-share-message.schema";

export type TelegramMiniAppShareMessage = z.infer<
  typeof telegramMiniAppShareMessageSchema
>;

export type TelegramMiniAppSharePayload =
  TelegramMiniAppShareMessage["payload"];

export function createTelegramMiniAppShareMessage(
  target: string,
  payload: TelegramMiniAppSharePayload,
): TelegramMiniAppShareMessage {
  return pingable<TelegramMiniAppShareMessage>({
    type: BffToClientType.TelegramMiniAppShare,
    target,
    payload,
  });
}
