import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const contextInitMessageSchema = z.object({
  type: z.literal(BffToClientType.ContextInit),
  payload: z.record(z.string(), z.unknown()),
  ...targetedShape,
  ...reliableShape,
});
