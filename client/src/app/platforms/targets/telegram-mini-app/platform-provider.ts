import { PLATFORM } from '../../base/platform';
import { TelegramMiniAppPlatform } from './telegram-mini-app-platform';

export const platformProvider = {
  provide: PLATFORM,
  useClass: TelegramMiniAppPlatform,
};
