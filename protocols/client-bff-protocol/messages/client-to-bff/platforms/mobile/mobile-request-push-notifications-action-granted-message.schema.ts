import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mobileRequestPushNotificationsActionGrantedMessageSchema =
  z.object({
    type: z.literal(
      ClientToBffType.MobileRequestPushNotificationsActionGranted,
    ),
    payload: z.strictObject({
      token: z.strictObject({ value: z.string() }),
    }),
    ...targetedShape,
    ...reliableShape,
  });
