import { type Message, type Reliable, pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type AppReconnectInfoMessage = Reliable<
  Message<
    BffToClientType.AppReconnectInfo,
    {
      serverInstanceId: string;
    }
  >
>;

export type AppReconnectInfoPayload = AppReconnectInfoMessage["payload"];

export function createAppReconnectInfoMessage(
  payload: AppReconnectInfoPayload,
): AppReconnectInfoMessage {
  return pingable<AppReconnectInfoMessage>({
    type: BffToClientType.AppReconnectInfo,
    payload,
  });
}
