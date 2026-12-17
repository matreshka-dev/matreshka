import { inject, Injectable } from '@angular/core';
import { clientBffProtocolVersion } from '../../client-bff-protocol-version';
import { WINDOW } from '../../tokens/window';
import { ProtocolVersionDiff } from './protocol-version-diff';
import { UpdateService } from './update.service';

/**
 * Dev-режим (`ng serve`): клиент собран из исходников, обновлять нечего.
 * При ломающем отличии протокола только предупреждаем разработчика.
 */
@Injectable()
export class DevUpdateService extends UpdateService {
  private readonly window = inject(WINDOW);

  protected override onProtocolMismatch(
    diff: ProtocolVersionDiff,
    serverProtocolVersion: string,
  ): void {
    if (diff === ProtocolVersionDiff.Breaking) {
      this.window.alert(
        `Версия протокола клиента (${clientBffProtocolVersion}) несовместима с сервером (${serverProtocolVersion}).`,
      );
    }
  }
}
