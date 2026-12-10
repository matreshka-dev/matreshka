import type { z } from "zod";
import { BffToClientType } from "./bff-to-client-type";
import type { bffToClientMessageReceivedMessageSchema } from "./message-received-message.schema";

export type BffToClientMessageReceivedMessage = z.infer<
  typeof bffToClientMessageReceivedMessageSchema
>;

export function createBffToClientMessageReceivedMessage(
  payload: BffToClientMessageReceivedMessage["payload"],
): BffToClientMessageReceivedMessage {
  return { type: BffToClientType.BffToClientMessageReceived, payload };
}
