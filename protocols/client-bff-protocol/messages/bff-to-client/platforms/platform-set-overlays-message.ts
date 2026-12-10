import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformSetOverlaysMessageSchema } from "./platform-set-overlays-message.schema";

export type PlatformSetOverlaysMessage = z.infer<
  typeof platformSetOverlaysMessageSchema
>;

export type PlatformSetOverlaysPayload = PlatformSetOverlaysMessage["payload"];

export function createPlatformSetOverlaysMessage(
  target: string,
  payload: PlatformSetOverlaysPayload,
): PlatformSetOverlaysMessage {
  return pingable<PlatformSetOverlaysMessage>({
    type: BffToClientType.PlatformSetOverlays,
    target,
    payload,
  });
}
