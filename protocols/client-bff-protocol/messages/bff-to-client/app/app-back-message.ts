import { type Message, type Reliable, pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type AppBackMessage = Reliable<Message<BffToClientType.AppBack>>;

export function createAppBackMessage(): AppBackMessage {
  return pingable<AppBackMessage>({ type: BffToClientType.AppBack });
}
