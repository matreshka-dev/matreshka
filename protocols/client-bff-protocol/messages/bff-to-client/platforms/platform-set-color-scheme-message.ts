import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type PlatformSetColorSchemeMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformSetColorScheme,
      {
        mode: "light" | "dark" | "system";
      }
    >
  >
>;

export type PlatformSetColorSchemePayload =
  PlatformSetColorSchemeMessage["payload"];

export type PlatformSetColorSchemeMode = PlatformSetColorSchemePayload["mode"];

export function createPlatformSetColorSchemeMessage(
  target: string,
  payload: PlatformSetColorSchemePayload,
): PlatformSetColorSchemeMessage {
  return pingable<PlatformSetColorSchemeMessage>({
    type: BffToClientType.PlatformSetColorScheme,
    target,
    payload,
  });
}
