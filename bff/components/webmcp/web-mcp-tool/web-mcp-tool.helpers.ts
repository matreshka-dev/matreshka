import { WebMcpToolAnnotation } from "@matreshka/client-bff-protocol/enums/web-mcp-tool-annotation";
import type { Condition as SerializedCondition } from "@matreshka/client-bff-protocol/types/condition";
import { z } from "zod";
import type { WebMcpToolConditions } from "./web-mcp-tool.types";

/** MCP: латиница, цифры, `-`, `_` (после trim). */
export const WEB_MCP_TOOL_NAME_PATTERN = /^[A-Za-z0-9_-]+$/;

export const webMcpToolSchema = z.object({
  name: z.string().trim().min(1).regex(WEB_MCP_TOOL_NAME_PATTERN, {
    message:
      "Tool name must contain only Latin letters, digits, hyphens (-), and underscores (_)",
  }),
  description: z.string().trim().min(1),
  annotations: z
    .array(z.enum(WebMcpToolAnnotation))
    .refine((items) => new Set(items).size === items.length, {
      message: "Annotations must be unique",
    })
    .optional()
    .default([]),
});

export function resolveWebMcpToolConditions(
  conditions: WebMcpToolConditions | undefined,
): SerializedCondition[] {
  const list =
    typeof conditions === "function" ? conditions() : (conditions ?? []);
  return list.map((condition) => condition.toJSON());
}
