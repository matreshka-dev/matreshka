import type { PublicKeyCredentialRequestOptionsJSON } from "@simplewebauthn/types";
import { z } from "zod";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformWebAuthnGetCredentialMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformWebAuthnGetCredential),
  payload: z.object({
    optionsJSON: typed<PublicKeyCredentialRequestOptionsJSON>(),
  }),
  ...targetedShape,
  ...reliableShape,
});
