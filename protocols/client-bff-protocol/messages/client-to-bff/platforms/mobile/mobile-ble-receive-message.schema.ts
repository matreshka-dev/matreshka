import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mobileBleReceiveMessageSchema = z.object({
  type: z.literal(ClientToBffType.MobileBleReceive),
  payload: z.object({
    device: z.strictObject({
      name: z.string().optional(),
      deviceId: z.string(),
    }),
    localName: z.string().optional(),
    txPower: z.number(),
    rssi: z.number(),
    manufacturerData: z.record(z.string(), z.unknown()).optional(),
    serviceData: z.record(z.string(), z.unknown()).optional(),
    uuids: z.array(z.string()),
  }),
  ...targetedShape,
  ...reliableShape,
});
