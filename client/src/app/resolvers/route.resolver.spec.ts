import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { firstValueFrom, from, isObservable, Subject } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';

import { ServerComponentClass } from '@matreshka/client-bff-protocol/enums/server-component-class';
import { createAppPageMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/app/index';
import type { PageConfig } from '@matreshka/client-bff-protocol/types/page-config';
import { PostmanService } from '../services/postman.service';
import { routeResolver } from './route.resolver';

class TestPostmanService {
  incomingMessage$ = new Subject<unknown>();
}

describe('routeResolver', () => {
  let postman: TestPostmanService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TestPostmanService,
        { provide: PostmanService, useExisting: TestPostmanService },
      ],
    });

    postman = TestBed.inject(TestPostmanService);
  });

  function resolvePage() {
    const router = TestBed.inject(Router);
    const { snapshot } = router.routerState;
    const result = TestBed.runInInjectionContext(() =>
      routeResolver(snapshot.root, snapshot),
    );
    return firstValueFrom(isObservable(result) ? result : from([result]));
  }

  it('должен резолвить PageConfig из AppPageMessage', async () => {
    const payload: PageConfig = {
      id: 'test-page',
      class: ServerComponentClass.Page,
      properties: { title: 'Test page', content: [] },
    };

    const resultPromise = resolvePage();

    postman.incomingMessage$.next(createAppPageMessage(payload));

    const result = await resultPromise;

    expect(result).toBe(payload);
  });

  it('должен игнорировать сообщения, не являющиеся AppPageMessage', async () => {
    const payload: PageConfig = {
      id: 'test-page-2',
      class: ServerComponentClass.Page,
      properties: { title: 'Test page 2', content: [] },
    };

    const resultPromise = resolvePage();

    // Сначала отправляем нерелевантное сообщение
    postman.incomingMessage$.next({ some: 'other-message' });
    // Теперь отправляем корректное сообщение
    postman.incomingMessage$.next(createAppPageMessage(payload));

    const result = await resultPromise;

    expect(result).toBe(payload);
  });
});
