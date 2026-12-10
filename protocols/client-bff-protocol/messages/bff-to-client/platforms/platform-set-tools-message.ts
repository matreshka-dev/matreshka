import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformSetToolsMessageSchema } from "./platform-set-tools-message.schema";

export type PlatformSetToolsMessage = z.infer<
  typeof platformSetToolsMessageSchema
>;

export type PlatformSetToolsPayload = PlatformSetToolsMessage["payload"];

export function createPlatformSetToolsMessage(
  target: string,
  payload: PlatformSetToolsPayload,
): PlatformSetToolsMessage {
  return pingable<PlatformSetToolsMessage>({
    type: BffToClientType.PlatformSetTools,
    target,
    payload,
  });
}
