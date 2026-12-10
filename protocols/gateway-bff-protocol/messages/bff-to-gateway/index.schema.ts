import { z } from "zod";
import { bffMessageSchema } from "./bff-message.schema";
import type { BffToGatewayMessage } from "./index";

/** Парсинг входящих сообщений BFF → gateway. */
export const bffToGatewayMessageSchema = z.discriminatedUnion("type", [
  bffMessageSchema,
]) satisfies z.ZodType<BffToGatewayMessage>;
