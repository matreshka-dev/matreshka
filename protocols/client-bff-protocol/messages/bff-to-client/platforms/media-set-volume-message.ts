import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type MediaSetVolumeMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MediaSetVolume,
      {
        mediaId: string;
        volume: number;
      }
    >
  >
>;

export type MediaSetVolumePayload = MediaSetVolumeMessage["payload"];

export function createMediaSetVolumeMessage(
  target: string,
  payload: MediaSetVolumePayload,
): MediaSetVolumeMessage {
  return pingable<MediaSetVolumeMessage>({
    type: BffToClientType.MediaSetVolume,
    target,
    payload,
  });
}
