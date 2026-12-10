import { handshakeMessageSchema } from "@matreshka/client-bff-protocol/messages/client-to-bff/app/handshake-message.schema";
import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import type { IncomingMessageData } from "@matreshka/client-bff-protocol/messages/message";
import { isType } from "@matreshka/client-bff-protocol/messages/message";

/** Результат парсинга client → BFF handshake для маршрутизации. */
export type ParsedClientHandshake = {
  applicationId: string;
};

/**
 * Извлекает `applicationId` из client handshake.
 *
 * @param raw Сериализованное JSON-сообщение от клиента.
 * @returns Распознанный handshake или `undefined`.
 */
export function parseClientHandshake(
  raw: string,
): ParsedClientHandshake | undefined {
  try {
    const data = JSON.parse(raw) as IncomingMessageData;
    const message = handshakeMessageSchema.parse(data);

    if (!isType(ClientToBffType.Handshake)(message)) {
      return undefined;
    }

    const { applicationId } = message.payload;
    if (applicationId.length === 0) {
      return undefined;
    }

    return { applicationId };
  } catch {
    return undefined;
  }
}
