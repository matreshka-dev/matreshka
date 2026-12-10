import { handshakeMessageSchema } from "@matreshka/client-bff-protocol/messages/bff-to-client/app/handshake-message.schema";
import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import type { IncomingMessageData } from "@matreshka/client-bff-protocol/messages/message";
import { isType } from "@matreshka/client-bff-protocol/messages/message";

/**
 * Извлекает client token из BFF → client handshake.
 *
 * @param raw Сериализованное JSON-сообщение от BFF.
 * @returns Client token или `undefined`, если сообщение не BFF handshake.
 */
export function extractBffHandshakeToken(raw: string): string | undefined {
  try {
    const data = JSON.parse(raw) as IncomingMessageData;
    const message = handshakeMessageSchema.parse(data);

    if (!isType(BffToClientType.Handshake)(message)) {
      return undefined;
    }

    const { token } = message.payload;
    return token.length > 0 ? token : undefined;
  } catch {
    return undefined;
  }
}
