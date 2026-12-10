import { z } from "zod";
import { reliableShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const clientHandshakePayloadSchema = z.object({
  applicationId: z.string(),
  protocolVersion: z.string(),
});

export const handshakeMessageSchema = z.object({
  type: z.literal(ClientToBffType.Handshake),
  payload: clientHandshakePayloadSchema,
  ...reliableShape,
});
