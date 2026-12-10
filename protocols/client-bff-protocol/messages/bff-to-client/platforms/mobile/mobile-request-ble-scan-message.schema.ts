import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const mobileRequestBleScanMessageSchema = z.object({
  type: z.literal(BffToClientType.MobileRequestBleScan),
  payload: z.object({
    services: z.array(z.union([z.number(), z.string()])).optional(),
    name: z.string().optional(),
    namePrefix: z.string().optional(),
  }),
  ...targetedShape,
  ...reliableShape,
});
