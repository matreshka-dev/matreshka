import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import {
  type IncomingMessageData,
  isType,
} from "@matreshka/client-bff-protocol/messages/message";

/**
 * Извлекает client token из BFF → client handshake.
 *
 * @param raw Сериализованное JSON-сообщение от BFF.
 * @returns Client token или `undefined`, если сообщение не BFF handshake.
 */
export function extractBffHandshakeToken(raw: string): string | undefined {
  try {
    const data = JSON.parse(raw) as IncomingMessageData;
    const payload = data.payload;
    if (
      !isType(BffToClientType.Handshake)(data) ||
      typeof data.id !== "string" ||
      typeof data.attempt !== "number" ||
      !Number.isInteger(data.attempt) ||
      data.attempt <= 0
    ) {
      return undefined;
    }

    if (typeof payload !== "object" || payload === null) {
      return undefined;
    }

    const fields = payload as Record<string, unknown>;
    if (
      typeof fields.serverInstanceId !== "string" ||
      typeof fields.token !== "string" ||
      typeof fields.clientDestroyTimeoutMs !== "number" ||
      typeof fields.protocolVersion !== "string" ||
      fields.settings === undefined
    ) {
      return undefined;
    }

    return fields.token.length > 0 ? fields.token : undefined;
  } catch {
    return undefined;
  }
}
