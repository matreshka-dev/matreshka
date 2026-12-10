import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const clientContextValueRecordSchema = z.object({
  key: z.string(),
  value: z.unknown(),
});

export const contextValuesMessageSchema = z.object({
  type: z.literal(ClientToBffType.ContextValues),
  payload: z.array(clientContextValueRecordSchema),
  ...targetedShape,
  ...reliableShape,
});
