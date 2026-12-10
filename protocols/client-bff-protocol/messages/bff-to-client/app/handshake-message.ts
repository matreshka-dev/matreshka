import type { z } from "zod";
import type { ColorRole } from "../../../enums/color-role";
import { packageVersion } from "../../../package-version";
import type { ColorToken } from "../../../types/color-token";
import type { AppFontsConfig } from "../../../types/fonts";
import { reliable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { handshakeMessageSchema } from "./handshake-message.schema";

export type HandshakeMessage = z.infer<typeof handshakeMessageSchema>;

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
