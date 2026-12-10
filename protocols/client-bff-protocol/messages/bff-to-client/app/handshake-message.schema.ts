import { z } from "zod";
import { reliableShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import type { HandshakeSettings } from "./handshake-message";

export const handshakeMessageSchema = z.object({
  type: z.literal(BffToClientType.Handshake),
  payload: z.object({
    serverInstanceId: z.string(),
    token: z.string(),
    clientDestroyTimeoutMs: z.number(),
    protocolVersion: z.string(),
    settings: typed<HandshakeSettings>(),
  }),
  ...reliableShape,
});
