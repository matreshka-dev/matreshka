import {
  type EnvironmentProviders,
  inject,
  provideEnvironmentInitializer,
  type Provider,
} from '@angular/core';
import { NativeLogService } from '../../../services/native-log.service';
import { NativeUpdateService } from '../../../services/update/native-update.service';
import { provideUpdateService } from '../../../services/update/provide-update-service';

/**
 * Общие провайдеры iOS и Android: обновление «по воздуху» через нативный плагин
 * и вывод нативных логов в JS-консоль. Service Worker в нативном приложении не нужен.
 */
export function mobilePlatformProviders(): (Provider | EnvironmentProviders)[] {
  return [
    provideUpdateService(NativeUpdateService),
    provideEnvironmentInitializer(() => void inject(NativeLogService).start()),
  ];
}
