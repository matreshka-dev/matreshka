import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type MediaSetSrcMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MediaSetSrc,
      {
        mediaId: string;
        src: string;
      }
    >
  >
>;

export type MediaSetSrcPayload = MediaSetSrcMessage["payload"];

export function createMediaSetSrcMessage(
  target: string,
  payload: MediaSetSrcPayload,
): MediaSetSrcMessage {
  return pingable<MediaSetSrcMessage>({
    type: BffToClientType.MediaSetSrc,
    target,
    payload,
  });
}
