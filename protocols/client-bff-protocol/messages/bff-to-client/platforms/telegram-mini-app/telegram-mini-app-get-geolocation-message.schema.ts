import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const telegramMiniAppGetGeolocationMessageSchema = z.object({
  type: z.literal(BffToClientType.TelegramMiniAppGetGeolocation),
  ...targetedShape,
  ...reliableShape,
});
