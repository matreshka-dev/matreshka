import { PLATFORM } from '../../base/platform';
import { MaxMiniAppPlatform } from './max-mini-app-platform';

export const platformProvider = {
  provide: PLATFORM,
  useClass: MaxMiniAppPlatform,
};
