import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { platformWebAuthnGetCredentialSuccessMessageSchema } from "./platform-webauthn-get-credential-success-message.schema";

export type PlatformWebAuthnGetCredentialSuccessMessage = z.infer<
  typeof platformWebAuthnGetCredentialSuccessMessageSchema
>;
export type PlatformWebAuthnGetCredentialSuccessPayload =
  PlatformWebAuthnGetCredentialSuccessMessage["payload"];

export function createPlatformWebAuthnGetCredentialSuccessMessage(
  target: string,
  payload: PlatformWebAuthnGetCredentialSuccessPayload,
): PlatformWebAuthnGetCredentialSuccessMessage {
  return pingable<PlatformWebAuthnGetCredentialSuccessMessage>({
    type: ClientToBffType.PlatformWebAuthnGetCredentialSuccess,
    target,
    payload,
  });
}
