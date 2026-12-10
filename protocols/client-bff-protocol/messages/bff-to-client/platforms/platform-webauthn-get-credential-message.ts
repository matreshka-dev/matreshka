import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformWebAuthnGetCredentialMessageSchema } from "./platform-webauthn-get-credential-message.schema";

export type PlatformWebAuthnGetCredentialMessage = z.infer<
  typeof platformWebAuthnGetCredentialMessageSchema
>;

export type PlatformWebAuthnGetCredentialPayload =
  PlatformWebAuthnGetCredentialMessage["payload"];

export function createPlatformWebAuthnGetCredentialMessage(
  target: string,
  payload: PlatformWebAuthnGetCredentialPayload,
): PlatformWebAuthnGetCredentialMessage {
  return pingable<PlatformWebAuthnGetCredentialMessage>({
    type: BffToClientType.PlatformWebAuthnGetCredential,
    target,
    payload,
  });
}
