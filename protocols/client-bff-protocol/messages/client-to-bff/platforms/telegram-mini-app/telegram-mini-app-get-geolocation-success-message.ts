import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { telegramMiniAppGetGeolocationSuccessMessageSchema } from "./telegram-mini-app-get-geolocation-success-message.schema";

export type TelegramMiniAppGetGeolocationSuccessMessage = z.infer<
  typeof telegramMiniAppGetGeolocationSuccessMessageSchema
>;
export type TelegramMiniAppGetGeolocationSuccessPayload =
  TelegramMiniAppGetGeolocationSuccessMessage["payload"];

export function createTelegramMiniAppGetGeolocationSuccessMessage(
  target: string,
  payload: TelegramMiniAppGetGeolocationSuccessPayload,
): TelegramMiniAppGetGeolocationSuccessMessage {
  return pingable<TelegramMiniAppGetGeolocationSuccessMessage>({
    type: ClientToBffType.TelegramMiniAppGetGeolocationSuccess,
    target,
    payload,
  });
}
