import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { telegramMiniAppRequestContactActionCancelMessageSchema } from "./telegram-mini-app-request-contact-action-cancel-message.schema";

export type TelegramMiniAppRequestContactActionCancelMessage = z.infer<
  typeof telegramMiniAppRequestContactActionCancelMessageSchema
>;

export function createTelegramMiniAppRequestContactActionCancelMessage(
  target: string,
): TelegramMiniAppRequestContactActionCancelMessage {
  return pingable<TelegramMiniAppRequestContactActionCancelMessage>({
    type: ClientToBffType.TelegramMiniAppRequestContactActionCancel,
    target,
    payload: {},
  });
}
