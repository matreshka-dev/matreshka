import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { telegramMiniAppGetGeolocationMessageSchema } from "./telegram-mini-app-get-geolocation-message.schema";

export type TelegramMiniAppGetGeolocationMessage = z.infer<
  typeof telegramMiniAppGetGeolocationMessageSchema
>;

export function createTelegramMiniAppGetGeolocationMessage(
  target: string,
): TelegramMiniAppGetGeolocationMessage {
  return pingable<TelegramMiniAppGetGeolocationMessage>({
    type: BffToClientType.TelegramMiniAppGetGeolocation,
    target,
  });
}
