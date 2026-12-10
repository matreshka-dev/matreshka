import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type {
  platformMediaStreamSuccessMessageSchema,
  platformMediaStreamTrackInfoSchema,
} from "./platform-media-stream-success-message.schema";

export type PlatformMediaStreamTrackInfo = z.infer<
  typeof platformMediaStreamTrackInfoSchema
>;

export type PlatformMediaStreamSuccessMessage = z.infer<
  typeof platformMediaStreamSuccessMessageSchema
>;
export type PlatformMediaStreamSuccessPayload =
  PlatformMediaStreamSuccessMessage["payload"];

export function createPlatformMediaStreamSuccessMessage(
  target: string,
  payload: PlatformMediaStreamSuccessPayload,
): PlatformMediaStreamSuccessMessage {
  return pingable<PlatformMediaStreamSuccessMessage>({
    type: ClientToBffType.PlatformMediaStreamSuccess,
    target,
    payload,
  });
}
