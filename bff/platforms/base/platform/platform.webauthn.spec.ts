import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import { type PlatformWebAuthnCreateCredentialMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-webauthn-create-credential-message";
import { createErrorMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/error-message";
import { createPlatformWebAuthnCreateCredentialSuccessMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/platform-webauthn-create-credential-success-message";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
import { firstValueFrom } from "rxjs";
import { describe, expect, it } from "vitest";
import { Client } from "../../../core/session/client";
import { BrowserPlatform } from "../../targets/browser";

describe("Platform WebAuthn", () => {
  it("createWebAuthnCredential sends message and handles success", async () => {
    const client = new Client();
    const platform = new BrowserPlatform(client);
    const outgoing: PlatformWebAuthnCreateCredentialMessage[] = [];
    client.outcomingMessage$.subscribe((message) => {
      if (isType(BffToClientType.PlatformWebAuthnCreateCredential)(message)) {
        outgoing.push(message);
      }
    });
    const optionsJSON = {
      challenge: "challenge",
      rp: { name: "Test", id: "localhost" },
      user: {
        id: "uid",
        name: "user@example.com",
        displayName: "User",
      },
      pubKeyCredParams: [{ alg: -7, type: "public-key" as const }],
    };

    const credentialPromise = firstValueFrom(
      platform.createWebAuthnCredential(optionsJSON),
    );

    expect(outgoing).toHaveLength(1);
    const sent = outgoing[0];
    expect(sent).toBeDefined();
    if (!sent) {
      return;
    }
    expect(sent.type).toBe(BffToClientType.PlatformWebAuthnCreateCredential);
    expect(sent.target).toMatch(/^platform-action-/);
    expect(sent.payload.optionsJSON).toEqual(optionsJSON);

    client.incomingMessage$.next(
      createPlatformWebAuthnCreateCredentialSuccessMessage(sent.target, {
        credentialJSON: {
          id: "id",
          rawId: "rawId",
          response: {
            clientDataJSON: "a",
            attestationObject: "b",
          },
          clientExtensionResults: {},
          type: "public-key",
        },
      }),
    );

    await expect(credentialPromise).resolves.toEqual(
      expect.objectContaining({ id: "id", type: "public-key" }),
    );
  });

  it("createWebAuthnCredential rejects on ErrorMessage", async () => {
    const client = new Client();
    const platform = new BrowserPlatform(client);
    const outgoing: PlatformWebAuthnCreateCredentialMessage[] = [];
    client.outcomingMessage$.subscribe((message) => {
      if (isType(BffToClientType.PlatformWebAuthnCreateCredential)(message)) {
        outgoing.push(message);
      }
    });

    const credentialPromise = firstValueFrom(
      platform.createWebAuthnCredential({
        challenge: "c",
        rp: { name: "Test", id: "localhost" },
        user: { id: "u", name: "n", displayName: "d" },
        pubKeyCredParams: [{ alg: -7, type: "public-key" }],
      }),
    );

    expect(outgoing[0]).toBeDefined();
    const scope = outgoing[0]?.target;
    expect(scope).toBeDefined();
    if (!scope) {
      return;
    }
    client.incomingMessage$.next(
      createErrorMessage(scope, { message: "User cancelled" }),
    );

    await expect(credentialPromise).rejects.toThrow("User cancelled");
  });
});
