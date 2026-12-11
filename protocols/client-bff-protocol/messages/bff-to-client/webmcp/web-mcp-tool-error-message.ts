import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type WebMcpToolErrorMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.WebMcpToolError,
      {
        message: string;
        callId: string;
      }
    >
  >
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
