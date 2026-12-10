import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformSetColorSchemeMessageSchema } from "./platform-set-color-scheme-message.schema";

export type PlatformSetColorSchemeMessage = z.infer<
  typeof platformSetColorSchemeMessageSchema
>;

export type PlatformSetColorSchemePayload =
  PlatformSetColorSchemeMessage["payload"];

export type PlatformSetColorSchemeMode = PlatformSetColorSchemePayload["mode"];

export function createPlatformSetColorSchemeMessage(
  target: string,
  payload: PlatformSetColorSchemePayload,
): PlatformSetColorSchemeMessage {
  return pingable<PlatformSetColorSchemeMessage>({
    type: BffToClientType.PlatformSetColorScheme,
    target,
    payload,
  });
}
