import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformGetUserMediaMessageSchema } from "./platform-get-user-media-message.schema";

export type PlatformGetUserMediaMessage = z.infer<
  typeof platformGetUserMediaMessageSchema
>;

export type PlatformGetUserMediaPayload =
  PlatformGetUserMediaMessage["payload"];

export function createPlatformGetUserMediaMessage(
  target: string,
  payload: PlatformGetUserMediaPayload,
): PlatformGetUserMediaMessage {
  return pingable<PlatformGetUserMediaMessage>({
    type: BffToClientType.PlatformGetUserMedia,
    target,
    payload,
  });
}
