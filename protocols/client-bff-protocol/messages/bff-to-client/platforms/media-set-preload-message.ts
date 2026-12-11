import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaPreload } from "../../../enums/media-preload";

export type MediaSetPreloadMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MediaSetPreload,
      {
        mediaId: string;
        preload: MediaPreload;
      }
    >
  >
>;

export type MediaSetPreloadPayload = MediaSetPreloadMessage["payload"];

export function createMediaSetPreloadMessage(
  target: string,
  payload: MediaSetPreloadPayload,
): MediaSetPreloadMessage {
  return pingable<MediaSetPreloadMessage>({
    type: BffToClientType.MediaSetPreload,
    target,
    payload,
  });
}
