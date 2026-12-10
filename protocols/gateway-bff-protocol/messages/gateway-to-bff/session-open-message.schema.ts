import { z } from "zod";
import { GatewayToBffType } from "../message-type";

export const sessionOpenMessageSchema = z.object({
  type: z.literal(GatewayToBffType.SessionOpen),
  payload: z.object({
    sessionId: z.string(),
    reconnectToken: z.string().optional(),
  }),
});
