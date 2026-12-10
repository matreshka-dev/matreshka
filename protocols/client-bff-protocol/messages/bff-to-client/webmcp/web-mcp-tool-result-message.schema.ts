import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const webMcpToolResultMessageSchema = z.object({
  type: z.literal(BffToClientType.WebMcpToolResult),
  payload: z.object({ result: z.string(), callId: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
