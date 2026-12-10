import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const browserOpenFileMessageSchema = z.object({
  type: z.literal(BffToClientType.BrowserOpenFile),
  payload: z.object({ url: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
