import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const telegramMiniAppDownloadFileMessageSchema = z.object({
  type: z.literal(BffToClientType.TelegramMiniAppDownloadFile),
  payload: z.object({ url: z.string(), filename: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
