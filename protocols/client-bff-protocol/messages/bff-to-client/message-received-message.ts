import { BffToClientType } from "./bff-to-client-type";

import { type Message, type MessageReceivedPayload } from "../message";

export type BffToClientMessageReceivedMessage = Message<
  BffToClientType.BffToClientMessageReceived,
  MessageReceivedPayload
>;

export function createBffToClientMessageReceivedMessage(
  payload: BffToClientMessageReceivedMessage["payload"],
): BffToClientMessageReceivedMessage {
  return { type: BffToClientType.BffToClientMessageReceived, payload };
}
