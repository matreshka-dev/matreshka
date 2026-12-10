import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaSetMutedMessageSchema } from "./media-set-muted-message.schema";

export type MediaSetMutedMessage = z.infer<typeof mediaSetMutedMessageSchema>;

export type MediaSetMutedPayload = MediaSetMutedMessage["payload"];

export function createMediaSetMutedMessage(
  target: string,
  payload: MediaSetMutedPayload,
): MediaSetMutedMessage {
  return pingable<MediaSetMutedMessage>({
    type: BffToClientType.MediaSetMuted,
    target,
    payload,
  });
}
