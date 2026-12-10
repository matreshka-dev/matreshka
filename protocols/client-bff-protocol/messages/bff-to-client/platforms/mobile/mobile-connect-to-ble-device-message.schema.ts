import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const mobileConnectToBleDeviceMessageSchema = z.object({
  type: z.literal(BffToClientType.MobileConnectToBleDevice),
  payload: z.object({
    deviceId: z.string(),
    disconnectNotifyTarget: z.string(),
  }),
  ...targetedShape,
  ...reliableShape,
});
