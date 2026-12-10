import { z } from "zod";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";
import type { ContextDiffBranch } from "./context-values-message";

export const contextValuesMessageSchema = z.object({
  type: z.literal(BffToClientType.ContextValues),
  payload: typed<ContextDiffBranch>(),
  ...targetedShape,
  ...reliableShape,
});
