import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaRequestPictureInPictureMessageSchema } from "./media-request-picture-in-picture-message.schema";

export type MediaRequestPictureInPictureMessage = z.infer<
  typeof mediaRequestPictureInPictureMessageSchema
>;

export function createMediaRequestPictureInPictureMessage(
  target: string,
  payload: MediaRequestPictureInPictureMessage["payload"],
): MediaRequestPictureInPictureMessage {
  return pingable<MediaRequestPictureInPictureMessage>({
    type: BffToClientType.MediaRequestPictureInPicture,
    target,
    payload,
  });
}
