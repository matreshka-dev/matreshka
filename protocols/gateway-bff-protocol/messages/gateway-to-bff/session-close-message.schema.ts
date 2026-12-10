import { z } from "zod";
import { GatewayToBffType } from "../message-type";

export const sessionCloseMessageSchema = z.object({
  type: z.literal(GatewayToBffType.SessionClose),
  payload: z.object({
    sessionId: z.string(),
  }),
});
