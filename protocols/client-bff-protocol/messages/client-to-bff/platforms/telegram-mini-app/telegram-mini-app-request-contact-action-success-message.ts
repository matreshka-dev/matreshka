import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { telegramMiniAppRequestContactActionSuccessMessageSchema } from "./telegram-mini-app-request-contact-action-success-message.schema";

export type TelegramMiniAppRequestContactActionSuccessMessage = z.infer<
  typeof telegramMiniAppRequestContactActionSuccessMessageSchema
>;

export function createTelegramMiniAppRequestContactActionSuccessMessage(
  target: string,
  payload: TelegramMiniAppRequestContactActionSuccessMessage["payload"],
): TelegramMiniAppRequestContactActionSuccessMessage {
  return pingable<TelegramMiniAppRequestContactActionSuccessMessage>({
    type: ClientToBffType.TelegramMiniAppRequestContactActionSuccess,
    target,
    payload,
  });
}
