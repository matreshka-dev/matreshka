import type { AuthenticationResponseJSON } from "@simplewebauthn/types";
import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";
import { webAuthnCredentialJsonSchema } from "./platform-webauthn-create-credential-success-message.schema";

export const platformWebAuthnGetCredentialSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.PlatformWebAuthnGetCredentialSuccess),
  payload: z.strictObject({
    credentialJSON: webAuthnCredentialJsonSchema<AuthenticationResponseJSON>(),
  }),
  ...targetedShape,
  ...reliableShape,
});
