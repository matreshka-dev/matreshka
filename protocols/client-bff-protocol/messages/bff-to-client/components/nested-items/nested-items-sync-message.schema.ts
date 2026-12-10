import { z } from "zod";
import type { NestedItemBase } from "../../../../types/nested-item-base";
import { reliableShape, targetedShape, typed } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const nestedItemsSyncMessageSchema = z.object({
  type: z.literal(BffToClientType.NestedItemsSync),
  payload: z.object({
    slot: z.string(),
    order: z.array(z.string()),
    upserts: z.array(typed<NestedItemBase>()),
  }),
  ...targetedShape,
  ...reliableShape,
});
