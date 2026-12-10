import type { PublicKeyCredentialCreationOptionsJSON } from "@simplewebauthn/types";
import { z } from "zod";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformWebAuthnCreateCredentialMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformWebAuthnCreateCredential),
  payload: z.object({
    optionsJSON: typed<PublicKeyCredentialCreationOptionsJSON>(),
  }),
  ...targetedShape,
  ...reliableShape,
});
