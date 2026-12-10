import { z } from "zod";
import { BffToGatewayType } from "../message-type";

export const bffMessageSchema = z.object({
  type: z.literal(BffToGatewayType.BffMessage),
  payload: z.object({
    sessionId: z.string(),
    message: z.string(),
  }),
});
