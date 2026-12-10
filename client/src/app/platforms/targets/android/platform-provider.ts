import { PLATFORM } from '../../base/platform';
import { AndroidPlatform } from './android-platform';

export const platformProvider = {
  provide: PLATFORM,
  useClass: AndroidPlatform,
};
