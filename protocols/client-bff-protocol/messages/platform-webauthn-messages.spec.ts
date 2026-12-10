import { describe, expect, it } from "vitest";
import { bffToClientMessageSchema } from "./bff-to-client/bff-to-client-message.schema";
import { createPlatformWebAuthnCreateCredentialMessage } from "./bff-to-client/platforms/platform-webauthn-create-credential-message";
import { createPlatformWebAuthnGetCredentialMessage } from "./bff-to-client/platforms/platform-webauthn-get-credential-message";
import { clientToBffMessageSchema } from "./client-to-bff/client-to-bff-message.schema";
import { createPlatformWebAuthnCreateCredentialSuccessMessage } from "./client-to-bff/platforms/platform-webauthn-create-credential-success-message";
import { createPlatformWebAuthnGetCredentialSuccessMessage } from "./client-to-bff/platforms/platform-webauthn-get-credential-success-message";

const sampleCreationOptions = {
  challenge: "challenge",
  rp: { name: "Matreshka", id: "localhost" },
  user: {
    id: "user-id",
    name: "user@example.com",
    displayName: "User",
  },
  pubKeyCredParams: [{ alg: -7, type: "public-key" as const }],
  timeout: 60_000,
  attestation: "none" as const,
  excludeCredentials: [],
  authenticatorSelection: {
    residentKey: "preferred" as const,
    userVerification: "preferred" as const,
  },
};

const sampleRegistrationResponse = {
  id: "credential-id",
  rawId: "credential-id",
  response: {
    clientDataJSON: "clientDataJSON",
    attestationObject: "attestationObject",
    transports: ["internal" as const],
  },
  clientExtensionResults: {},
  type: "public-key" as const,
  authenticatorAttachment: "platform" as const,
};

describe("platform WebAuthn messages", () => {
  it("roundtrips BFF → client WebAuthn messages", () => {
    const cases = [
      createPlatformWebAuthnCreateCredentialMessage("scope-1", {
        optionsJSON: sampleCreationOptions,
      }),
      createPlatformWebAuthnGetCredentialMessage("scope-2", {
        optionsJSON: {
          challenge: "challenge",
          timeout: 60_000,
          rpId: "localhost",
          allowCredentials: [],
          userVerification: "preferred",
        },
      }),
    ];

    for (const message of cases) {
      const parsed = bffToClientMessageSchema.parse(
        JSON.parse(JSON.stringify(message)),
      );
      expect(parsed).toEqual(message);
    }
  });

  it("roundtrips client → BFF WebAuthn success messages", () => {
    const cases = [
      createPlatformWebAuthnCreateCredentialSuccessMessage("scope-1", {
        credentialJSON: sampleRegistrationResponse,
      }),
      createPlatformWebAuthnGetCredentialSuccessMessage("scope-2", {
        credentialJSON: {
          id: "credential-id",
          rawId: "credential-id",
          response: {
            clientDataJSON: "clientDataJSON",
            authenticatorData: "authenticatorData",
            signature: "signature",
          },
          clientExtensionResults: {},
          type: "public-key",
        },
      }),
    ];

    for (const message of cases) {
      const parsed = clientToBffMessageSchema.parse(
        JSON.parse(JSON.stringify(message)),
      );
      expect(parsed).toEqual(message);
    }
  });
});
