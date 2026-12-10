import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const webMcpToolCallMessageSchema = z.object({
  type: z.literal(ClientToBffType.WebMcpToolCall),
  payload: z.object({ input: z.unknown().optional() }),
  ...targetedShape,
  ...reliableShape,
});
