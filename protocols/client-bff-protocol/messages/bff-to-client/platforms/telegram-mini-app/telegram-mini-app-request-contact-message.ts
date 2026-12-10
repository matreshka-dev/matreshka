import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { telegramMiniAppRequestContactMessageSchema } from "./telegram-mini-app-request-contact-message.schema";

export type TelegramMiniAppRequestContactMessage = z.infer<
  typeof telegramMiniAppRequestContactMessageSchema
>;

export function createTelegramMiniAppRequestContactMessage(
  target: string,
): TelegramMiniAppRequestContactMessage {
  return pingable<TelegramMiniAppRequestContactMessage>({
    type: BffToClientType.TelegramMiniAppRequestContact,
    target,
  });
}
