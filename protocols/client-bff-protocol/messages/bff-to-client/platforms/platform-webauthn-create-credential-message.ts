import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { PublicKeyCredentialCreationOptionsJSON } from "@simplewebauthn/types";

export type PlatformWebAuthnCreateCredentialMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformWebAuthnCreateCredential,
      {
        optionsJSON: PublicKeyCredentialCreationOptionsJSON;
      }
    >
  >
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
