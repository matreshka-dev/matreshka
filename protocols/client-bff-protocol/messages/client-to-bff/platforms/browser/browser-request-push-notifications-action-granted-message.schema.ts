import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const browserRequestPushNotificationsActionGrantedMessageSchema =
  z.object({
    type: z.literal(
      ClientToBffType.BrowserRequestPushNotificationsActionGranted,
    ),
    payload: z.strictObject({
      subscription: z.strictObject({
        endpoint: z.string(),
        expirationTime: z.number().nullable().optional(),
        keys: z.strictObject({
          auth: z.string(),
          p256dh: z.string(),
        }),
      }),
    }),
    ...targetedShape,
    ...reliableShape,
  });
