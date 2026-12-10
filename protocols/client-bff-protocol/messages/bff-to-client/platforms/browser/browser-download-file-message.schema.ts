import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const browserDownloadFileMessageSchema = z.object({
  type: z.literal(BffToClientType.BrowserDownloadFile),
  payload: z.object({ url: z.string(), filename: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
