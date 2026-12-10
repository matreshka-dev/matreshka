import { z } from "zod";
import { messageReceivedPayloadSchema } from "../message.schema";
import { BffToClientType } from "./bff-to-client-type";

export const bffToClientMessageReceivedMessageSchema = z.object({
  type: z.literal(BffToClientType.BffToClientMessageReceived),
  payload: messageReceivedPayloadSchema,
});
