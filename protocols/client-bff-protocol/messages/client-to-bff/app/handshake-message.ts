import type { z } from "zod";
import { packageVersion } from "../../../package-version";
import { reliable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { handshakeMessageSchema } from "./handshake-message.schema";

export type ClientHandshakeInput = Omit<
  ClientHandshakePayload,
  "protocolVersion"
>;

export type HandshakeMessage = z.infer<typeof handshakeMessageSchema>;
export type ClientHandshakePayload = HandshakeMessage["payload"];

export function createHandshakeMessage(
  input: ClientHandshakeInput,
): HandshakeMessage {
  return reliable<HandshakeMessage>({
    type: ClientToBffType.Handshake,
    payload: { ...input, protocolVersion: packageVersion },
  });
}
