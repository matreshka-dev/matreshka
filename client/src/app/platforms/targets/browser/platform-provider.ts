import { PLATFORM } from '../../base/platform';
import { webPlatformProviders } from '../../base/web-platform/web-platform-providers';
import { BrowserPlatform } from './browser-platform';

export const platformProviders = [
  { provide: PLATFORM, useClass: BrowserPlatform },
  ...webPlatformProviders(),
];
