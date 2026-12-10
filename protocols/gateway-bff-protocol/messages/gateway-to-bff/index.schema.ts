import { z } from "zod";
import { clientMessageSchema } from "./client-message.schema";
import { connectedMessageSchema } from "./connected-message.schema";
import { errorMessageSchema } from "./error-message.schema";
import type { GatewayToBffMessage } from "./index";
import { sessionCloseMessageSchema } from "./session-close-message.schema";
import { sessionOpenMessageSchema } from "./session-open-message.schema";

/** Парсинг входящих сообщений gateway → BFF. */
export const gatewayToBffMessageSchema = z.discriminatedUnion("type", [
  connectedMessageSchema,
  sessionOpenMessageSchema,
  clientMessageSchema,
  sessionCloseMessageSchema,
  errorMessageSchema,
]) satisfies z.ZodType<GatewayToBffMessage>;
