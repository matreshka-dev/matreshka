import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const telegramMiniAppRequestContactActionCancelMessageSchema = z.object({
  type: z.literal(ClientToBffType.TelegramMiniAppRequestContactActionCancel),
  payload: z.object({}),
  ...targetedShape,
  ...reliableShape,
});
