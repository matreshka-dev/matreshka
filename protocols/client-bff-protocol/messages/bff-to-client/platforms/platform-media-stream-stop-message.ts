import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformMediaStreamStopMessageSchema } from "./platform-media-stream-stop-message.schema";

export type PlatformMediaStreamStopMessage = z.infer<
  typeof platformMediaStreamStopMessageSchema
>;

export type PlatformMediaStreamStopPayload =
  PlatformMediaStreamStopMessage["payload"];

export function createPlatformMediaStreamStopMessage(
  target: string,
  payload: PlatformMediaStreamStopPayload,
): PlatformMediaStreamStopMessage {
  return pingable<PlatformMediaStreamStopMessage>({
    type: BffToClientType.PlatformMediaStreamStop,
    target,
    payload,
  });
}
