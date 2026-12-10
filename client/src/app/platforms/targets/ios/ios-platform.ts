import { PlatformId } from '@matreshka/client-bff-protocol/enums/platform-id';
import { MobilePlatform } from '../../base/mobile-platform';

export class IosPlatform extends MobilePlatform {
  id(): PlatformId {
    return PlatformId.Ios;
  }
}
