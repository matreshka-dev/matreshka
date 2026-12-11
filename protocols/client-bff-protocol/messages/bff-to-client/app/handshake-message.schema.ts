import { z } from "zod";
import { BffToClientType } from "../bff-to-client-type";

/**
 * Минимальная проверка BFF → client handshake. Используется только gateway.
 *
 * Полная форма сообщения — тип `HandshakeMessage`. Gateway читает из него
 * лишь `payload.token`, чтобы записать reconnect. Остальные поля клиенту
 * уходят в исходной строке и здесь не проверяются.
 */
export const handshakeMessageSchema = z.object({
  type: z.literal(BffToClientType.Handshake),
  payload: z.object({
    token: z.string(),
  }),
});
