import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { PublicKeyCredentialRequestOptionsJSON } from "@simplewebauthn/types";

export type PlatformWebAuthnGetCredentialMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformWebAuthnGetCredential,
      {
        optionsJSON: PublicKeyCredentialRequestOptionsJSON;
      }
    >
  >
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
