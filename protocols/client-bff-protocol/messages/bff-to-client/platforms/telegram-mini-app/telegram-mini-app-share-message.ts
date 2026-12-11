import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type TelegramMiniAppShareMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.TelegramMiniAppShare,
      {
        url?: string;
        title?: string;
        text?: string;
      }
    >
  >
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
