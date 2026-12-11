import { type Message, type Reliable, pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type AppReloadMessage = Reliable<Message<BffToClientType.AppReload>>;

export function createAppReloadMessage(): AppReloadMessage {
  return pingable<AppReloadMessage>({ type: BffToClientType.AppReload });
}
