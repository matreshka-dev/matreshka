import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type MediaSetLoopMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MediaSetLoop,
      {
        mediaId: string;
        loop: boolean;
      }
    >
  >
>;

export type MediaSetLoopPayload = MediaSetLoopMessage["payload"];

export function createMediaSetLoopMessage(
  target: string,
  payload: MediaSetLoopPayload,
): MediaSetLoopMessage {
  return pingable<MediaSetLoopMessage>({
    type: BffToClientType.MediaSetLoop,
    target,
    payload,
  });
}
