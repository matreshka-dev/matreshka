import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaPlayMessageSchema } from "./media-play-message.schema";

export type MediaPlayMessage = z.infer<typeof mediaPlayMessageSchema>;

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
