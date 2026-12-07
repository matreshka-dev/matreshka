import { z } from "zod";

export const pushSubscriptionGrantedMessageSchema = z.strictObject({
  subscription: z.strictObject({
    endpoint: z.string(),
    expirationTime: z.number().nullable().optional(),
    keys: z.strictObject({
      auth: z.string(),
      p256dh: z.string(),
    }),
  }),
});

export const webAuthnJsonObjectSchema = z.record(z.string(), z.unknown());

export const webAuthnRegistrationResponseSchema = z.strictObject({
  credentialJSON: webAuthnJsonObjectSchema,
});

export const webAuthnAuthenticationResponseSchema = z.strictObject({
  credentialJSON: webAuthnJsonObjectSchema,
});
