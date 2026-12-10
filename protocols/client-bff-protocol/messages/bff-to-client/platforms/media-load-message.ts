import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaLoadMessageSchema } from "./media-load-message.schema";

export type MediaLoadMessage = z.infer<typeof mediaLoadMessageSchema>;

export function createMediaLoadMessage(
  target: string,
  payload: MediaLoadMessage["payload"],
): MediaLoadMessage {
  return pingable<MediaLoadMessage>({
    type: BffToClientType.MediaLoad,
    target,
    payload,
  });
}
