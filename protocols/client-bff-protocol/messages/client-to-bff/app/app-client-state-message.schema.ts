import { z } from "zod";
import { PlatformId } from "../../../enums/platform-id";
import { reliableShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const clientStateSchema = z.strictObject({
  route: z.strictObject({
    visitedAt: z.number(),
    path: z.string(),
    query: z.record(z.string(), z.string()),
  }),
  storage: z.record(z.string(), z.string()),
  language: z.string(),
  userAgent: z.string(),
  prefersColorScheme: z.enum(["light", "dark", "system"]),
  platform: z.strictObject({
    id: z.enum(PlatformId),
    payload: z.unknown(),
  }),
});

export const appClientStateMessageSchema = z.object({
  type: z.literal(ClientToBffType.AppClientState),
  payload: clientStateSchema,
  ...reliableShape,
});
