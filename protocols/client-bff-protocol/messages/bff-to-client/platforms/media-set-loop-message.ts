import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaSetLoopMessageSchema } from "./media-set-loop-message.schema";

export type MediaSetLoopMessage = z.infer<typeof mediaSetLoopMessageSchema>;

export type MediaSetLoopPayload = MediaSetLoopMessage["payload"];

export function createMediaSetLoopMessage(
  target: string,
  payload: MediaSetLoopPayload,
): MediaSetLoopMessage {
  return pingable<MediaSetLoopMessage>({
    type: BffToClientType.MediaSetLoop,
    target,
    payload,
  });
}
