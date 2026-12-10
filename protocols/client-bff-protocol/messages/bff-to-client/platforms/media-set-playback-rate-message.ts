import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaSetPlaybackRateMessageSchema } from "./media-set-playback-rate-message.schema";

export type MediaSetPlaybackRateMessage = z.infer<
  typeof mediaSetPlaybackRateMessageSchema
>;

export type MediaSetPlaybackRatePayload =
  MediaSetPlaybackRateMessage["payload"];

export function createMediaSetPlaybackRateMessage(
  target: string,
  payload: MediaSetPlaybackRatePayload,
): MediaSetPlaybackRateMessage {
  return pingable<MediaSetPlaybackRateMessage>({
    type: BffToClientType.MediaSetPlaybackRate,
    target,
    payload,
  });
}
