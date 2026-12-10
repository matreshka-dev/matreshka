import type { z } from "zod";
import type { MessageReceivedPayload } from "../message";
import { ClientToBffType } from "./client-to-bff-type";
import type { clientToBffMessageReceivedMessageSchema } from "./message-received-message.schema";

export type ClientToBffMessageReceivedMessage = z.infer<
  typeof clientToBffMessageReceivedMessageSchema
>;

export function createClientToBffMessageReceivedMessage(
  payload: MessageReceivedPayload,
): ClientToBffMessageReceivedMessage {
  return { type: ClientToBffType.ClientToBffMessageReceived, payload };
}
