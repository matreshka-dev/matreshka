import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const maxMiniAppRequestContactMessageSchema = z.object({
  type: z.literal(BffToClientType.MaxMiniAppRequestContact),
  ...targetedShape,
  ...reliableShape,
});
