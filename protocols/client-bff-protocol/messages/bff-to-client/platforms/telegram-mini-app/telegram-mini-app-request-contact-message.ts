import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type TelegramMiniAppRequestContactMessage = Reliable<
  Targeted<Message<BffToClientType.TelegramMiniAppRequestContact>>
>;

export function createTelegramMiniAppRequestContactMessage(
  target: string,
): TelegramMiniAppRequestContactMessage {
  return pingable<TelegramMiniAppRequestContactMessage>({
    type: BffToClientType.TelegramMiniAppRequestContact,
    target,
  });
}
