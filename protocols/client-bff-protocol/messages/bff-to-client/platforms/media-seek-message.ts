import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type MediaSeekMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MediaSeek,
      {
        mediaId: string;
        time: number;
      }
    >
  >
>;

export type MediaSeekPayload = MediaSeekMessage["payload"];

export function createMediaSeekMessage(
  target: string,
  payload: MediaSeekPayload,
): MediaSeekMessage {
  return pingable<MediaSeekMessage>({
    type: BffToClientType.MediaSeek,
    target,
    payload,
  });
}
