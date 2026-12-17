import { PLATFORM } from '../../base/platform';
import { webPlatformProviders } from '../../base/web-platform/web-platform-providers';
import { MaxMiniAppPlatform } from './max-mini-app-platform';

export const platformProviders = [
  { provide: PLATFORM, useClass: MaxMiniAppPlatform },
  ...webPlatformProviders(),
];
