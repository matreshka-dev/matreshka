import type { RegistrationResponseJSON } from "@simplewebauthn/types";
import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

/** Объект JSON credential: не `undefined`, не массив и не примитив. */
export const webAuthnCredentialJsonSchema = <T>() =>
  z.custom<T>(
    (value) =>
      typeof value === "object" && value !== null && !Array.isArray(value),
  );

export const platformWebAuthnCreateCredentialSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.PlatformWebAuthnCreateCredentialSuccess),
  payload: z.strictObject({
    credentialJSON: webAuthnCredentialJsonSchema<RegistrationResponseJSON>(),
  }),
  ...targetedShape,
  ...reliableShape,
});
