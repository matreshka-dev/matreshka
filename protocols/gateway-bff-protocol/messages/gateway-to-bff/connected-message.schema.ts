import { z } from "zod";
import { GatewayToBffType } from "../message-type";

export const connectedMessageSchema = z.object({
  type: z.literal(GatewayToBffType.Connected),
  payload: z.object({
    bffId: z.string(),
    applicationIds: z.array(z.string()).readonly(),
  }),
});
