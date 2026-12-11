import type { ColorRole } from "../../../enums/color-role";
import { packageVersion } from "../../../package-version";
import type { ColorToken } from "../../../types/color-token";
import type { AppFontsConfig } from "../../../types/fonts";
import { type Message, type Reliable, reliable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type HandshakeMessage = Reliable<
  Message<
    BffToClientType.Handshake,
    {
      serverInstanceId: string;
      token: string;
      clientDestroyTimeoutMs: number;
      protocolVersion: string;
      settings: HandshakeSettings;
    }
  >
>;

export type HandshakePayload = HandshakeMessage["payload"];

export type HandshakeSettings = {
  appName: string;
  appShortName?: string;
  analytics?: { yandex?: { id: string } };
  faviconUrl?: { svg?: string; png: string };
  pwaIconUrl?: { png: string; svg?: string };
  fonts: AppFontsConfig;
  colors: {
    registry: Record<string, ColorToken>;
    default: Partial<Record<ColorRole, string>>;
  };
};

export type HandshakeInput = Omit<HandshakePayload, "protocolVersion">;

export function createHandshakeMessage(
  input: HandshakeInput,
): HandshakeMessage {
  return reliable<HandshakeMessage>({
    type: BffToClientType.Handshake,
    payload: { ...input, protocolVersion: packageVersion },
  });
}
