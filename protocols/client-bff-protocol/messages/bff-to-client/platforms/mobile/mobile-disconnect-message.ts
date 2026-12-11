import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileDisconnectMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileDisconnect,
      {
        deviceId: string;
      }
    >
  >
>;

export type MobileDisconnectPayload = MobileDisconnectMessage["payload"];

export function createMobileDisconnectMessage(
  target: string,
  payload: MobileDisconnectPayload,
): MobileDisconnectMessage {
  return pingable<MobileDisconnectMessage>({
    type: BffToClientType.MobileDisconnect,
    target,
    payload,
  });
}
