import { inject, isDevMode, type Provider, type Type } from '@angular/core';
import { DevUpdateService } from './dev-update.service';
import { UpdateService } from './update.service';

/** Подключает реализацию `UpdateService` платформы; в dev-режиме — `DevUpdateService`. */
export function provideUpdateService(
  implementation: Type<UpdateService>,
): Provider[] {
  return [
    implementation,
    DevUpdateService,
    {
      provide: UpdateService,
      useFactory: () =>
        isDevMode() ? inject(DevUpdateService) : inject(implementation),
    },
  ];
}
