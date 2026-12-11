import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { WebMcpToolConfig } from "../../../types/web-mcp-tool-config";

export type PlatformSetToolsMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformSetTools,
      {
        tools: WebMcpToolConfig[];
      }
    >
  >
>;

export type PlatformSetToolsPayload = PlatformSetToolsMessage["payload"];

export function createPlatformSetToolsMessage(
  target: string,
  payload: PlatformSetToolsPayload,
): PlatformSetToolsMessage {
  return pingable<PlatformSetToolsMessage>({
    type: BffToClientType.PlatformSetTools,
    target,
    payload,
  });
}
