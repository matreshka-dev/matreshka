import { z } from "zod";
import { GatewayToBffType } from "../message-type";

export const errorMessageSchema = z.object({
  type: z.literal(GatewayToBffType.Error),
  payload: z.object({
    message: z.string(),
  }),
});
