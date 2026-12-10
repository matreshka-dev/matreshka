import type { AuthenticationResponseJSON } from "@simplewebauthn/types";
import { z } from "zod";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const platformWebAuthnGetCredentialSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.PlatformWebAuthnGetCredentialSuccess),
  payload: z.object({ credentialJSON: typed<AuthenticationResponseJSON>() }),
  ...targetedShape,
  ...reliableShape,
});
