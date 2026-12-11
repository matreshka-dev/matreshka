import { handshakeMessageSchema } from "@matreshka/client-bff-protocol/messages/bff-to-client/app/handshake-message.schema";

/**
 * Извлекает client token из BFF → client handshake.
 *
 * @param raw Сериализованное JSON-сообщение от BFF.
 * @returns Client token или `undefined`, если сообщение не BFF handshake.
 */
export function extractBffHandshakeToken(raw: string): string | undefined {
  try {
    const message = handshakeMessageSchema.parse(JSON.parse(raw));
    return message.payload.token.length > 0 ? message.payload.token : undefined;
  } catch {
    return undefined;
  }
}
