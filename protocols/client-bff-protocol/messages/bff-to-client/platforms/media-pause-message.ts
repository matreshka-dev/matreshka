import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaIdPayload } from "./media-id-payload";

export type MediaPauseMessage = Reliable<
  Targeted<Message<BffToClientType.MediaPause, MediaIdPayload>>
>;

export function createMediaPauseMessage(
  target: string,
  payload: MediaPauseMessage["payload"],
): MediaPauseMessage {
  return pingable<MediaPauseMessage>({
    type: BffToClientType.MediaPause,
    target,
    payload,
  });
}
