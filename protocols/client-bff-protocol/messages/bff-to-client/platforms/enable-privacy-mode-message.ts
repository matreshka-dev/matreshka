import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { enablePrivacyModeMessageSchema } from "./enable-privacy-mode-message.schema";

export type EnablePrivacyModeMessage = z.infer<
  typeof enablePrivacyModeMessageSchema
>;

export function createEnablePrivacyModeMessage(
  target: string,
): EnablePrivacyModeMessage {
  return pingable<EnablePrivacyModeMessage>({
    type: BffToClientType.EnablePrivacyMode,
    target,
  });
}
