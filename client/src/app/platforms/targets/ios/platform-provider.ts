import { mobilePlatformProviders } from '../../base/mobile-platform/mobile-platform-providers';
import { PLATFORM } from '../../base/platform';
import { IosPlatform } from './ios-platform';

export const platformProviders = [
  { provide: PLATFORM, useClass: IosPlatform },
  ...mobilePlatformProviders(),
];
