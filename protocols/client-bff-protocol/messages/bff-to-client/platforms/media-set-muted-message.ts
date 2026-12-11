import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type MediaSetMutedMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MediaSetMuted,
      {
        mediaId: string;
        muted: boolean;
      }
    >
  >
>;

export type MediaSetMutedPayload = MediaSetMutedMessage["payload"];

export function createMediaSetMutedMessage(
  target: string,
  payload: MediaSetMutedPayload,
): MediaSetMutedMessage {
  return pingable<MediaSetMutedMessage>({
    type: BffToClientType.MediaSetMuted,
    target,
    payload,
  });
}
