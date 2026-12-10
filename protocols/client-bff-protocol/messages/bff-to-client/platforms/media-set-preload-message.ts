import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaSetPreloadMessageSchema } from "./media-set-preload-message.schema";

export type MediaSetPreloadMessage = z.infer<
  typeof mediaSetPreloadMessageSchema
>;

export type MediaSetPreloadPayload = MediaSetPreloadMessage["payload"];

export function createMediaSetPreloadMessage(
  target: string,
  payload: MediaSetPreloadPayload,
): MediaSetPreloadMessage {
  return pingable<MediaSetPreloadMessage>({
    type: BffToClientType.MediaSetPreload,
    target,
    payload,
  });
}
