import type { RegistrationResponseJSON } from "@simplewebauthn/types";
import { z } from "zod";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const platformWebAuthnCreateCredentialSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.PlatformWebAuthnCreateCredentialSuccess),
  payload: z.object({ credentialJSON: typed<RegistrationResponseJSON>() }),
  ...targetedShape,
  ...reliableShape,
});
