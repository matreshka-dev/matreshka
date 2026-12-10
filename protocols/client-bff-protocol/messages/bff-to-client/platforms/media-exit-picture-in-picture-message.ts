import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { mediaExitPictureInPictureMessageSchema } from "./media-exit-picture-in-picture-message.schema";

export type MediaExitPictureInPictureMessage = z.infer<
  typeof mediaExitPictureInPictureMessageSchema
>;

export function createMediaExitPictureInPictureMessage(
  target: string,
  payload: MediaExitPictureInPictureMessage["payload"],
): MediaExitPictureInPictureMessage {
  return pingable<MediaExitPictureInPictureMessage>({
    type: BffToClientType.MediaExitPictureInPicture,
    target,
    payload,
  });
}
