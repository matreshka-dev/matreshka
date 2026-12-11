import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaIdPayload } from "./media-id-payload";

export type MediaExitPictureInPictureMessage = Reliable<
  Targeted<Message<BffToClientType.MediaExitPictureInPicture, MediaIdPayload>>
>;

export function createMediaExitPictureInPictureMessage(
  target: string,
  payload: MediaExitPictureInPictureMessage["payload"],
): MediaExitPictureInPictureMessage {
  return pingable<MediaExitPictureInPictureMessage>({
    type: BffToClientType.MediaExitPictureInPicture,
    target,
    payload,
  });
}
