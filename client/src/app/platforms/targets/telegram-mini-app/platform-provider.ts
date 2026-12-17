import { PLATFORM } from '../../base/platform';
import { webPlatformProviders } from '../../base/web-platform/web-platform-providers';
import { TelegramMiniAppPlatform } from './telegram-mini-app-platform';

export const platformProviders = [
  { provide: PLATFORM, useClass: TelegramMiniAppPlatform },
  ...webPlatformProviders(),
];
