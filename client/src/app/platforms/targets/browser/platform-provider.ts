import { PLATFORM } from '../../base/platform';
import { BrowserPlatform } from './browser-platform';

export const platformProvider = {
  provide: PLATFORM,
  useClass: BrowserPlatform,
};
