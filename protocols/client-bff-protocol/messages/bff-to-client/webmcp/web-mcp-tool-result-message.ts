import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type WebMcpToolResultMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.WebMcpToolResult,
      {
        result: string;
        callId: string;
      }
    >
  >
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
