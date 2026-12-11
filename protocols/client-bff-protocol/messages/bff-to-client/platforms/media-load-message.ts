import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaIdPayload } from "./media-id-payload";

export type MediaLoadMessage = Reliable<
  Targeted<Message<BffToClientType.MediaLoad, MediaIdPayload>>
>;

export function createMediaLoadMessage(
  target: string,
  payload: MediaLoadMessage["payload"],
): MediaLoadMessage {
  return pingable<MediaLoadMessage>({
    type: BffToClientType.MediaLoad,
    target,
    payload,
  });
}
