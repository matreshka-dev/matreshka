import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { webMcpToolResultMessageSchema } from "./web-mcp-tool-result-message.schema";

export type WebMcpToolResultMessage = z.infer<
  typeof webMcpToolResultMessageSchema
>;

export type WebMcpToolResultPayload = WebMcpToolResultMessage["payload"];

export function createWebMcpToolResultMessage(
  target: string,
  payload: WebMcpToolResultPayload,
): WebMcpToolResultMessage {
  return pingable<WebMcpToolResultMessage>({
    type: BffToClientType.WebMcpToolResult,
    target,
    payload,
  });
}
