import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { webMcpToolErrorMessageSchema } from "./web-mcp-tool-error-message.schema";

export type WebMcpToolErrorMessage = z.infer<
  typeof webMcpToolErrorMessageSchema
>;

export type WebMcpToolErrorPayload = WebMcpToolErrorMessage["payload"];

export function createWebMcpToolErrorMessage(
  target: string,
  payload: WebMcpToolErrorPayload,
): WebMcpToolErrorMessage {
  return pingable<WebMcpToolErrorMessage>({
    type: BffToClientType.WebMcpToolError,
    target,
    payload,
  });
}
