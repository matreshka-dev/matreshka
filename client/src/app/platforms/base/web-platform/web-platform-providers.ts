import {
  type EnvironmentProviders,
  isDevMode,
  type Provider,
} from '@angular/core';
import { provideServiceWorker } from '@angular/service-worker';
import { provideUpdateService } from '../../../services/update/provide-update-service';
import { SwUpdateService } from '../../../services/update/sw-update.service';

/** Общие провайдеры web-платформ (браузер, мини-приложения): обновление через Service Worker. */
export function webPlatformProviders(): (Provider | EnvironmentProviders)[] {
  return [
    provideUpdateService(SwUpdateService),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerImmediately',
    }),
  ];
}
