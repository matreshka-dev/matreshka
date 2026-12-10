import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformWebAuthnCreateCredentialMessageSchema } from "./platform-webauthn-create-credential-message.schema";

export type PlatformWebAuthnCreateCredentialMessage = z.infer<
  typeof platformWebAuthnCreateCredentialMessageSchema
>;

export type PlatformWebAuthnCreateCredentialPayload =
  PlatformWebAuthnCreateCredentialMessage["payload"];

export function createPlatformWebAuthnCreateCredentialMessage(
  target: string,
  payload: PlatformWebAuthnCreateCredentialPayload,
): PlatformWebAuthnCreateCredentialMessage {
  return pingable<PlatformWebAuthnCreateCredentialMessage>({
    type: BffToClientType.PlatformWebAuthnCreateCredential,
    target,
    payload,
  });
}
