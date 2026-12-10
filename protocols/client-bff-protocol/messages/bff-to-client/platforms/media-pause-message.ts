import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaPauseMessageSchema } from "./media-pause-message.schema";

export type MediaPauseMessage = z.infer<typeof mediaPauseMessageSchema>;

export function createMediaPauseMessage(
  target: string,
  payload: MediaPauseMessage["payload"],
): MediaPauseMessage {
  return pingable<MediaPauseMessage>({
    type: BffToClientType.MediaPause,
    target,
    payload,
  });
}
