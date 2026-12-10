import { Injectable } from '@angular/core';
import { type BffToClientMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-message';
import { type ClientToBffMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-message';
import { BehaviorSubject, Subject } from 'rxjs';
import { SourceConfig } from '../../types/source-config';

/**
 * Тестовый двойник PostmanService.
 * Используется только в unit-тестах, чтобы иметь возможность
 * напрямую эмитить входящие сообщения через incomingMessage$.next(...).
 */
@Injectable()
export class TestPostmanService {
  incomingMessage$ = new Subject<BffToClientMessage>();
  outcomingMessage$ = new Subject<ClientToBffMessage>();
  connected$ = new BehaviorSubject<boolean>(false);

  connected(): boolean {
    return this.connected$.value;
  }

  attachSource(_source: SourceConfig) {
    // В тестовом сервисе соединение с реальным сервером не требуется.
  }

  detachSource() {
    this.connected$.next(false);
  }
}
