import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformGetDisplayMediaMessageSchema } from "./platform-get-display-media-message.schema";

export type PlatformGetDisplayMediaMessage = z.infer<
  typeof platformGetDisplayMediaMessageSchema
>;

export type PlatformGetDisplayMediaPayload =
  PlatformGetDisplayMediaMessage["payload"];

export function createPlatformGetDisplayMediaMessage(
  target: string,
  payload: PlatformGetDisplayMediaPayload,
): PlatformGetDisplayMediaMessage {
  return pingable<PlatformGetDisplayMediaMessage>({
    type: BffToClientType.PlatformGetDisplayMedia,
    target,
    payload,
  });
}
