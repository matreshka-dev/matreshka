import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaStreamConstraints } from "../../../types/media-stream-constraints";

export type PlatformGetUserMediaMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformGetUserMedia,
      {
        streamId: string;
        constraints?: MediaStreamConstraints;
      }
    >
  >
>;

export type PlatformGetUserMediaPayload =
  PlatformGetUserMediaMessage["payload"];

export function createPlatformGetUserMediaMessage(
  target: string,
  payload: PlatformGetUserMediaPayload,
): PlatformGetUserMediaMessage {
  return pingable<PlatformGetUserMediaMessage>({
    type: BffToClientType.PlatformGetUserMedia,
    target,
    payload,
  });
}
