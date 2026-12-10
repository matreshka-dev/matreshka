import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const browserDownloadCsvContentMessageSchema = z.object({
  type: z.literal(BffToClientType.BrowserDownloadCsvContent),
  payload: z.object({
    filename: z.string(),
    content: z.array(z.array(z.string())),
  }),
  ...targetedShape,
  ...reliableShape,
});
