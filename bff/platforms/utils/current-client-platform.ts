import { PlatformId } from "@matreshka/client-bff-protocol/enums/platform-id";
import { Client, currentClient } from "../../core";
import { Platform } from "../base/platform";
import { ServerPlatform } from "../base/server-platform";
import { AndroidPlatform } from "../targets/android";
import { BrowserPlatform } from "../targets/browser";
import { IosPlatform } from "../targets/ios";
import { MaxMiniAppPlatform } from "../targets/max-mini-app";
import { PwaPlatform } from "../targets/pwa";
import { TelegramMiniAppPlatform } from "../targets/telegram-mini-app";

const CACHE: WeakMap<Client, Platform> = new WeakMap();

export function currentClientPlatform(): Platform {
  return clientPlatform(currentClient());
}

export function clientPlatform(client: Client): Platform {
  if (!CACHE.has(client)) {
    const platforms: Partial<
      Record<PlatformId, new (client: Client) => Platform>
    > = {
      [PlatformId.Android]: AndroidPlatform,
      [PlatformId.Ios]: IosPlatform,
      [PlatformId.WebPwa]: PwaPlatform,
      [PlatformId.WebTelegramMiniApp]: TelegramMiniAppPlatform,
      [PlatformId.WebMaxMiniApp]: MaxMiniAppPlatform,
      [PlatformId.WebBrowser]: BrowserPlatform, // Fallback, всегда должна быть последней из настоящих
      [PlatformId.Server]: ServerPlatform,
    };

    const platformId = client.state$.getValue().platform.id;
    const PlatformClass = platforms[platformId];
    if (!PlatformClass) {
      throw new Error("Unknown client platform");
    }
    const instance = new PlatformClass(client);
    CACHE.set(client, instance);
  }
  return CACHE.get(client) as Platform;
}
