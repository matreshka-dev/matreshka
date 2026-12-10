import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const telegramMiniAppRequestContactMessageSchema = z.object({
  type: z.literal(BffToClientType.TelegramMiniAppRequestContact),
  ...targetedShape,
  ...reliableShape,
});
