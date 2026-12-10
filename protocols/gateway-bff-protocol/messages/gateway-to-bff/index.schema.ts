import { z } from "zod";
import { GatewayToBffType } from "../message-type";
import { clientMessageSchema } from "./client-message.schema";
import { connectedMessageSchema } from "./connected-message.schema";
import { errorMessageSchema } from "./error-message.schema";
import type { GatewayToBffMessage } from "./index";
import { sessionCloseMessageSchema } from "./session-close-message.schema";
import { sessionOpenMessageSchema } from "./session-open-message.schema";

/** Схема каждого сообщения gateway → BFF. Пропущенный член enum не компилируется. */
export const gatewayToBffSchemas = {
  [GatewayToBffType.Connected]: connectedMessageSchema,
  [GatewayToBffType.SessionOpen]: sessionOpenMessageSchema,
  [GatewayToBffType.ClientMessage]: clientMessageSchema,
  [GatewayToBffType.SessionClose]: sessionCloseMessageSchema,
  [GatewayToBffType.Error]: errorMessageSchema,
} satisfies Record<GatewayToBffType, z.ZodType>;

/** Парсинг входящих сообщений gateway → BFF. */
export const gatewayToBffMessageSchema = {
  parse: parseGatewayToBffMessage,
};

/** Проверяет входящий кадр gateway → BFF схемой, выбранной по `type`. */
export function parseGatewayToBffMessage(data: unknown): GatewayToBffMessage {
  const { type } = z.object({ type: z.string() }).parse(data);
  const schema = gatewayToBffSchemas[type as GatewayToBffType];
  if (!schema) {
    throw new Error(`Unknown message type ${type}`);
  }
  return schema.parse(data);
}
