import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { platformWebAuthnCreateCredentialSuccessMessageSchema } from "./platform-webauthn-create-credential-success-message.schema";

export type PlatformWebAuthnCreateCredentialSuccessMessage = z.infer<
  typeof platformWebAuthnCreateCredentialSuccessMessageSchema
>;
export type PlatformWebAuthnCreateCredentialSuccessPayload =
  PlatformWebAuthnCreateCredentialSuccessMessage["payload"];

export function createPlatformWebAuthnCreateCredentialSuccessMessage(
  target: string,
  payload: PlatformWebAuthnCreateCredentialSuccessPayload,
): PlatformWebAuthnCreateCredentialSuccessMessage {
  return pingable<PlatformWebAuthnCreateCredentialSuccessMessage>({
    type: ClientToBffType.PlatformWebAuthnCreateCredentialSuccess,
    target,
    payload,
  });
}
