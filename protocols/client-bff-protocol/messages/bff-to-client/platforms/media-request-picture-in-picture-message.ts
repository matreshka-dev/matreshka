import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaIdPayload } from "./media-id-payload";

export type MediaRequestPictureInPictureMessage = Reliable<
  Targeted<
    Message<BffToClientType.MediaRequestPictureInPicture, MediaIdPayload>
  >
>;

export function createMediaRequestPictureInPictureMessage(
  target: string,
  payload: MediaRequestPictureInPictureMessage["payload"],
): MediaRequestPictureInPictureMessage {
  return pingable<MediaRequestPictureInPictureMessage>({
    type: BffToClientType.MediaRequestPictureInPicture,
    target,
    payload,
  });
}
