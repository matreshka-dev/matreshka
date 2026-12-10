import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaSeekMessageSchema } from "./media-seek-message.schema";

export type MediaSeekMessage = z.infer<typeof mediaSeekMessageSchema>;

export type MediaSeekPayload = MediaSeekMessage["payload"];

export function createMediaSeekMessage(
  target: string,
  payload: MediaSeekPayload,
): MediaSeekMessage {
  return pingable<MediaSeekMessage>({
    type: BffToClientType.MediaSeek,
    target,
    payload,
  });
}
