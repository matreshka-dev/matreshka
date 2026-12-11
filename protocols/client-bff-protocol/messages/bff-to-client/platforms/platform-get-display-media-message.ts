import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { DisplayMediaStreamOptions } from "../../../types/media-stream-constraints";

export type PlatformGetDisplayMediaMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformGetDisplayMedia,
      {
        streamId: string;
        options?: DisplayMediaStreamOptions;
      }
    >
  >
>;

export type PlatformGetDisplayMediaPayload =
  PlatformGetDisplayMediaMessage["payload"];

export function createPlatformGetDisplayMediaMessage(
  target: string,
  payload: PlatformGetDisplayMediaPayload,
): PlatformGetDisplayMediaMessage {
  return pingable<PlatformGetDisplayMediaMessage>({
    type: BffToClientType.PlatformGetDisplayMedia,
    target,
    payload,
  });
}
