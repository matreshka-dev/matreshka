import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const contextInitMessageSchema = z.object({
  type: z.literal(ClientToBffType.ContextInit),
  payload: z.record(z.string(), z.unknown()),
  ...targetedShape,
  ...reliableShape,
});
