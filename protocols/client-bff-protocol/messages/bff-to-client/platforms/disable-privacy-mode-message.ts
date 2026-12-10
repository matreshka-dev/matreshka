import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { disablePrivacyModeMessageSchema } from "./disable-privacy-mode-message.schema";

export type DisablePrivacyModeMessage = z.infer<
  typeof disablePrivacyModeMessageSchema
>;

export function createDisablePrivacyModeMessage(
  target: string,
): DisablePrivacyModeMessage {
  return pingable<DisablePrivacyModeMessage>({
    type: BffToClientType.DisablePrivacyMode,
    target,
  });
}
