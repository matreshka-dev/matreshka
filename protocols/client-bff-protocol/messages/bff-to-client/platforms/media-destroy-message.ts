import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaDestroyMessageSchema } from "./media-destroy-message.schema";

export type MediaDestroyMessage = z.infer<typeof mediaDestroyMessageSchema>;

export function createMediaDestroyMessage(
  target: string,
  payload: MediaDestroyMessage["payload"],
): MediaDestroyMessage {
  return pingable<MediaDestroyMessage>({
    type: BffToClientType.MediaDestroy,
    target,
    payload,
  });
}
