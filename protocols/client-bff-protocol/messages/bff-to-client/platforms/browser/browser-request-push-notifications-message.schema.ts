import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const browserRequestPushNotificationsMessageSchema = z.object({
  type: z.literal(BffToClientType.BrowserRequestPushNotifications),
  payload: z.object({ publicKey: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
