import { z } from "zod";
import { reliableShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const appStorageValueMessageSchema = z.object({
  type: z.literal(BffToClientType.AppStorageValue),
  payload: z.object({ key: z.string(), value: z.string().optional() }),
  ...reliableShape,
});
