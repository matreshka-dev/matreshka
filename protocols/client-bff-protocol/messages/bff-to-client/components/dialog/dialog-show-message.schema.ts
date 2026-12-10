import { z } from "zod";
import type { DialogConfig } from "../../../../types/dialog-config";
import { reliableShape, targetedShape, typed } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const dialogShowMessageSchema = z.object({
  type: z.literal(BffToClientType.DialogShow),
  payload: typed<DialogConfig>(),
  ...targetedShape,
  ...reliableShape,
});
