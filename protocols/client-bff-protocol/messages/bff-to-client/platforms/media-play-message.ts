import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaIdPayload } from "./media-id-payload";

export type MediaPlayMessage = Reliable<
  Targeted<Message<BffToClientType.MediaPlay, MediaIdPayload>>
>;

export function createMediaPlayMessage(
  target: string,
  payload: MediaPlayMessage["payload"],
): MediaPlayMessage {
  return pingable<MediaPlayMessage>({
    type: BffToClientType.MediaPlay,
    target,
    payload,
  });
}
