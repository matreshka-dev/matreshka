import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const mobileDiscoverBleServicesMessageSchema = z.object({
  type: z.literal(BffToClientType.MobileDiscoverBleServices),
  payload: z.object({ deviceId: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
