import { PLATFORM } from '../../base/platform';
import { IosPlatform } from './ios-platform';

export const platformProvider = {
  provide: PLATFORM,
  useClass: IosPlatform,
};
