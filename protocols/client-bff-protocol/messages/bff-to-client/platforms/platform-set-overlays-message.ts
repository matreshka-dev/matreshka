import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type PlatformSetOverlaysMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformSetOverlays,
      {
        overlays: unknown[];
      }
    >
  >
>;

export type PlatformSetOverlaysPayload = PlatformSetOverlaysMessage["payload"];

export function createPlatformSetOverlaysMessage(
  target: string,
  payload: PlatformSetOverlaysPayload,
): PlatformSetOverlaysMessage {
  return pingable<PlatformSetOverlaysMessage>({
    type: BffToClientType.PlatformSetOverlays,
    target,
    payload,
  });
}
