import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaSetVolumeMessageSchema } from "./media-set-volume-message.schema";

export type MediaSetVolumeMessage = z.infer<typeof mediaSetVolumeMessageSchema>;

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
