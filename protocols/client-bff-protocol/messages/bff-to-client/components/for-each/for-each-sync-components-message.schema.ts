import { z } from "zod";
import type { ForEachSyncComponentsPayload } from "../../../../types/for-each-config";
import { reliableShape, targetedShape, typed } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const forEachSyncComponentsMessageSchema = z.object({
  type: z.literal(BffToClientType.ForEachSyncComponents),
  payload: typed<ForEachSyncComponentsPayload>(),
  ...targetedShape,
  ...reliableShape,
});
