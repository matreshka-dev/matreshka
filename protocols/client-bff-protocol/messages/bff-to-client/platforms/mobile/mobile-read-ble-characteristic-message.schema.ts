import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const mobileReadBleCharacteristicMessageSchema = z.object({
  type: z.literal(BffToClientType.MobileReadBleCharacteristic),
  payload: z.object({
    deviceId: z.string(),
    serviceId: z.union([z.number(), z.string()]),
    characteristicId: z.union([z.number(), z.string()]),
  }),
  ...targetedShape,
  ...reliableShape,
});
