import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type MediaSetPlaybackRateMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MediaSetPlaybackRate,
      {
        mediaId: string;
        playbackRate: number;
      }
    >
  >
>;

export type MediaSetPlaybackRatePayload =
  MediaSetPlaybackRateMessage["payload"];

export function createMediaSetPlaybackRateMessage(
  target: string,
  payload: MediaSetPlaybackRatePayload,
): MediaSetPlaybackRateMessage {
  return pingable<MediaSetPlaybackRateMessage>({
    type: BffToClientType.MediaSetPlaybackRate,
    target,
    payload,
  });
}
