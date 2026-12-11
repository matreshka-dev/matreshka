import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaIdPayload } from "./media-id-payload";

export type MediaDestroyMessage = Reliable<
  Targeted<Message<BffToClientType.MediaDestroy, MediaIdPayload>>
>;

export function createMediaDestroyMessage(
  target: string,
  payload: MediaDestroyMessage["payload"],
): MediaDestroyMessage {
  return pingable<MediaDestroyMessage>({
    type: BffToClientType.MediaDestroy,
    target,
    payload,
  });
}
