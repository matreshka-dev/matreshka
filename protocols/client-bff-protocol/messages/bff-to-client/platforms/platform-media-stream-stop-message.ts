import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type PlatformMediaStreamStopMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformMediaStreamStop,
      {
        streamId: string;
      }
    >
  >
>;

export type PlatformMediaStreamStopPayload =
  PlatformMediaStreamStopMessage["payload"];

export function createPlatformMediaStreamStopMessage(
  target: string,
  payload: PlatformMediaStreamStopPayload,
): PlatformMediaStreamStopMessage {
  return pingable<PlatformMediaStreamStopMessage>({
    type: BffToClientType.PlatformMediaStreamStop,
    target,
    payload,
  });
}
