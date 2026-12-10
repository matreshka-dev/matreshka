import { z } from "zod";
import type { PopoverConfig } from "../../../../types/popover-config";
import { reliableShape, targetedShape, typed } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const popoverShowMessageSchema = z.object({
  type: z.literal(BffToClientType.PopoverShow),
  payload: z.object({
    source: z.string(),
    anchor: z.string().optional(),
    popover: typed<PopoverConfig>(),
  }),
  ...targetedShape,
  ...reliableShape,
});
