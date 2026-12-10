import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaSetSrcMessageSchema } from "./media-set-src-message.schema";

export type MediaSetSrcMessage = z.infer<typeof mediaSetSrcMessageSchema>;

export type MediaSetSrcPayload = MediaSetSrcMessage["payload"];

export function createMediaSetSrcMessage(
  target: string,
  payload: MediaSetSrcPayload,
): MediaSetSrcMessage {
  return pingable<MediaSetSrcMessage>({
    type: BffToClientType.MediaSetSrc,
    target,
    payload,
  });
}
