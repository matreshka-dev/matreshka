import { z } from "zod";
import { messageReceivedPayloadSchema } from "../message.schema";
import { ClientToBffType } from "./client-to-bff-type";

export const clientToBffMessageReceivedMessageSchema = z.object({
  type: z.literal(ClientToBffType.ClientToBffMessageReceived),
  payload: messageReceivedPayloadSchema,
});
