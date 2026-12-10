import { z } from "zod";
import { reliableShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const appBackMessageSchema = z.object({
  type: z.literal(BffToClientType.AppBack),
  ...reliableShape,
});
