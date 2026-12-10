import { z } from "zod";
import type { WebMcpToolConfig } from "../../../types/web-mcp-tool-config";
import { reliableShape, targetedShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformSetToolsMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformSetTools),
  payload: z.object({ tools: z.array(typed<WebMcpToolConfig>()) }),
  ...targetedShape,
  ...reliableShape,
});
