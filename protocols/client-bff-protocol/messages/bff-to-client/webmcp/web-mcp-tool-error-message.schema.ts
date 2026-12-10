import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const webMcpToolErrorMessageSchema = z.object({
  type: z.literal(BffToClientType.WebMcpToolError),
  payload: z.object({ message: z.string(), callId: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
