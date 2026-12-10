import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const mobileDisconnectMessageSchema = z.object({
  type: z.literal(BffToClientType.MobileDisconnect),
  payload: z.object({ deviceId: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
