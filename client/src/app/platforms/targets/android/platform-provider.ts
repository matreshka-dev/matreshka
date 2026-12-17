import { mobilePlatformProviders } from '../../base/mobile-platform/mobile-platform-providers';
import { PLATFORM } from '../../base/platform';
import { AndroidPlatform } from './android-platform';

export const platformProviders = [
  { provide: PLATFORM, useClass: AndroidPlatform },
  ...mobilePlatformProviders(),
];
