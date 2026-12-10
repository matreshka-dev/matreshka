import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { webMcpToolCallMessageSchema } from "./web-mcp-tool-call-message.schema";

/**
 * Вызов WebMCP-тулза. target - id тулза, выданный BFF при объявлении.
 * `input` - аргументы вызова (проверяются Zod-схемой тулза на BFF, если она задана).
 */
export type WebMcpToolCallMessage = z.infer<typeof webMcpToolCallMessageSchema>;
export type WebMcpToolCallPayload = WebMcpToolCallMessage["payload"];

export function createWebMcpToolCallMessage(
  target: string,
  payload: WebMcpToolCallPayload = {},
): WebMcpToolCallMessage {
  return pingable<WebMcpToolCallMessage>({
    type: ClientToBffType.WebMcpToolCall,
    target,
    payload,
  });
}
