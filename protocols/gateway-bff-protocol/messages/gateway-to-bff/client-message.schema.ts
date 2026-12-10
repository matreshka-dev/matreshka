import { z } from "zod";
import { GatewayToBffType } from "../message-type";

export const clientMessageSchema = z.object({
  type: z.literal(GatewayToBffType.ClientMessage),
  payload: z.object({
    sessionId: z.string(),
    message: z.string(),
  }),
});
