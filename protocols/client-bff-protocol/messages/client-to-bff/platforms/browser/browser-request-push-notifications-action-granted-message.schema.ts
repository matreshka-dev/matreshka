import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const browserRequestPushNotificationsActionGrantedMessageSchema =
  z.object({
    type: z.literal(
      ClientToBffType.BrowserRequestPushNotificationsActionGranted,
    ),
    payload: z.object({ subscription: z.unknown() }),
    ...targetedShape,
    ...reliableShape,
  });
