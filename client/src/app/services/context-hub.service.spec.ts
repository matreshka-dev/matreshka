import { ClientToBffType } from '@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type';
import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { ComponentContextDependencyHolds } from './component-hub/component-context-dependency-holds';
import { ContextHubService } from './context-hub.service';
import { PostmanService } from './postman.service';
import { TestPostmanService } from './tests/test-postman.service';

import { type ContextInitMessage as BffContextInitMessage, type ContextValuesMessage as BffContextValuesMessage, type ContextDestroyMessage, createContextInitMessage, createContextValuesMessage, createContextDestroyMessage, type ContextDiffNode } from '@matreshka/client-bff-protocol/messages/bff-to-client/context/index';
import { type ClientToBffMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-message';
import { type ContextInitMessage as ClientToBffContextInitMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/context/context-init-message';
import { type ContextValuesMessage as ClientToBffContextValuesMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/context/context-values-message';
import { ContextChangeEvent } from '../types/context-change-event';

describe('Контекст', () => {
  let service: ContextHubService;
  let contextConsumers: ComponentContextDependencyHolds;
  let postman: TestPostmanService;

  function retainContext(contextId: string) {
    contextConsumers.addConsumer(contextId);
  }
  function releaseContext(contextId: string) {
    contextConsumers.removeConsumer(contextId);
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContextHubService,
        {
          provide: PostmanService,
          useClass: TestPostmanService,
        },
      ],
    });

    service = TestBed.inject(ContextHubService);
    contextConsumers = TestBed.inject(ComponentContextDependencyHolds);
    postman = TestBed.inject(PostmanService) as unknown as TestPostmanService;
  });

  it('инициализация контекста', () => {
    const contextId = 'ctx1';
    let initCompleted = false;

    const sentMessages: ClientToBffMessage[] = [];
    const sub = postman.outcomingMessage$.subscribe((msg) =>
      sentMessages.push(msg),
    );

    const init$ = service.init$(contextId);
    init$.subscribe((value) => {
      initCompleted = value;
    });

    // Клиент отправляет запрос на инициализацию контекста
    expect(sentMessages).toHaveLength(1);
    const initMessage = sentMessages[0] as ClientToBffContextInitMessage;
    expect(initMessage.type).toBe(ClientToBffType.ContextInit);
    expect(initMessage.target).toBe(contextId);

    // До ответа сервера контекст не загружен
    expect(service.loaded(contextId)).toBe(false);
    expect(initCompleted).toBe(false);

    // Сервер присылает значения контекста
    const initialValues = { field: 1 };
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, initialValues),
    );

    // После инициализации контекст загружен и observable инициализации срабатывает
    expect(service.loaded(contextId)).toBe(true);
    expect(initCompleted).toBe(true);
    expect(service.value('ctx1.field')).toBe(1);

    sub.unsubscribe();
  });

  it('статус загрузки', () => {
    const contextId = 'ctx-loaded';

    expect(service.loaded(contextId)).toBe(false);

    service.init$(contextId);

    // Пока нет ответа от сервера, контекст не считается загруженным
    expect(service.loaded(contextId)).toBe(false);

    postman.incomingMessage$.next(
      createContextInitMessage(contextId, { foo: 'bar' }),
    );

    expect(service.loaded(contextId)).toBe(true);
  });

  it('получение значения по ключу', () => {
    const contextId = 'ctx-values';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, {
        simple: 1,
        nested: { value: 42 },
      }),
    );

    expect(service.value('ctx-values.simple')).toBe(1);
    expect(service.value('ctx-values.nested.value')).toBe(42);
  });

  it('неизвестный ключ', () => {
    const contextId = 'ctx-values';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, {
        simple: 1,
        nested: { value: 42 },
      }),
    );

    expect(service.value('ctx-values.unknown')).toBeUndefined();
    expect(service.value('ctx-values.nested.unknown')).toBeUndefined();
  });

  it('плейсхолдер в том же контексте', () => {
    const contextId = 'ctx-same';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, {
        keyName: 'target',
        target: 'same-context-value',
      }),
    );

    const result = service.value('ctx-same.@{ctx-same.keyName}');
    expect(result).toBe('same-context-value');
  });

  it('плейсхолдер со значением по умолчанию', () => {
    const contextId = 'ctx-default';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, {
        defaultKey: 'default-value',
      }),
    );

    const result = service.value(
      'ctx-default.@{ctx-default.missingKey=defaultKey}',
    );
    expect(result).toBe('default-value');
  });

  it('плейсхолдер из другого контекста', () => {
    const mainId = 'ctx-main';
    const otherId = 'ctx-other';

    service.init$(otherId);
    service.init$(mainId);

    postman.incomingMessage$.next(
      createContextInitMessage(otherId, {
        keyName: 'field',
      }),
    );
    postman.incomingMessage$.next(
      createContextInitMessage(mainId, {
        field: 'cross-context-value',
      }),
    );

    const result = service.value('ctx-main.@{ctx-other.keyName}');
    expect(result).toBe('cross-context-value');
  });

  it('вложенный плейсхолдер между контекстами', () => {
    const mainId = 'ctx-main-nested';
    const ctxA = 'ctx-a';
    const ctxB = 'ctx-b';

    service.init$(ctxB);
    service.init$(ctxA);
    service.init$(mainId);

    postman.incomingMessage$.next(
      createContextInitMessage(ctxB, {
        keyName: 'field',
      }),
    );
    postman.incomingMessage$.next(
      createContextInitMessage(ctxA, {
        nestedPath: '@{ctx-b.keyName}',
      }),
    );
    postman.incomingMessage$.next(
      createContextInitMessage(mainId, {
        field: 'nested-cross-context-value',
      }),
    );

    const result = service.value('ctx-main-nested.@{ctx-a.nestedPath}');
    expect(result).toBe('nested-cross-context-value');
  });

  it('неизвестный плейсхолдер', () => {
    const contextId = 'ctx-empty';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, {
        existing: 'value',
      }),
    );

    const result = service.replacePlaceholders(
      `prefix @{${contextId}.missingKey} suffix`,
    );
    expect(result).toBe('prefix  suffix');
  });

  it('серверное обновление значения', () => {
    const contextId = 'ctx-server-change';

    const sentMessages: ClientToBffMessage[] = [];
    const sub = postman.outcomingMessage$.subscribe((msg) =>
      sentMessages.push(msg),
    );

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, { field: 1 }),
    );

    const changeEvents: ContextChangeEvent[] = [];
    service.change$.subscribe((event) => changeEvents.push(event));

    // Сбрасываем сообщения после init-сообщения клиента
    sentMessages.length = 0;

    // Сервер обновляет значение контекста
    const serverDiff: ContextDiffNode = {
      field: 2,
    };
    postman.incomingMessage$.next(
      createContextValuesMessage(contextId, serverDiff),
    );

    expect(service.value('ctx-server-change.field')).toBe(2);
    expect(changeEvents).toHaveLength(1);
    expect(changeEvents[0]).toEqual({
      contextId,
      values: [{ key: 'field', value: 2 }],
    });

    // При обновлении с сервера клиент не должен отправлять сообщение обратно
    expect(sentMessages).toHaveLength(0);

    sub.unsubscribe();
  });

  it('серверная вставка в массив публикует изменение массива', () => {
    const contextId = 'ctx-server-insert';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, { items: ['A', 'C'] }),
    );

    const changeEvents: ContextChangeEvent[] = [];
    service.change$.subscribe((event) => changeEvents.push(event));

    postman.incomingMessage$.next(
      createContextValuesMessage(contextId, {
        items: { $insert: [[1, ['B']]] },
      }),
    );

    expect(service.value(`${contextId}.items`)).toEqual(['A', 'B', 'C']);
    expect(changeEvents).toEqual([
      {
        contextId,
        values: [{ key: 'items', value: ['A', 'B', 'C'] }],
      },
    ]);
  });

  it('сервер создаёт объект частичным деревом свойств', () => {
    const contextId = 'ctx-server-new-object';

    service.init$(contextId);
    postman.incomingMessage$.next(createContextInitMessage(contextId, {}));

    const changeEvents: ContextChangeEvent[] = [];
    service.change$.subscribe((event) => changeEvents.push(event));

    postman.incomingMessage$.next(
      createContextValuesMessage(contextId, {
        'id31@1': { index: '30' },
      }),
    );

    expect(service.value(`${contextId}.id31@1`)).toEqual({ index: '30' });
    expect(changeEvents).toEqual([
      {
        contextId,
        values: [{ key: 'id31@1.index', value: '30' }],
      },
    ]);
  });

  it('ошибка partial tree не меняет контекст', () => {
    const contextId = 'ctx-bad-diff';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, { items: [1, 2] }),
    );

    const changeEvents: ContextChangeEvent[] = [];
    service.change$.subscribe((event) => changeEvents.push(event));

    postman.incomingMessage$.next(
      createContextValuesMessage(contextId, {
        items: { $remove: [9] },
      }),
    );

    expect(service.value(`${contextId}.items`)).toEqual([1, 2]);
    expect(changeEvents).toHaveLength(0);
  });

  it('клиентское обновление значения', () => {
    const contextId = 'ctx-client-set';

    const sentMessages: ClientToBffMessage[] = [];
    const sub = postman.outcomingMessage$.subscribe((msg) =>
      sentMessages.push(msg),
    );

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, { field: 1 }),
    );

    const changeEvents: ContextChangeEvent[] = [];
    service.change$.subscribe((event) => changeEvents.push(event));

    sentMessages.length = 0;

    // Установка нового значения — должно обновить контекст, вызвать change$ и отправить сообщение на сервер
    const clientChange = [{ key: 'field', value: 2 }];
    service.setValues(contextId, clientChange);

    expect(service.value('ctx-client-set.field')).toBe(2);
    expect(changeEvents).toHaveLength(1);
    expect(changeEvents[0]).toEqual({ contextId, values: clientChange });

    expect(sentMessages).toHaveLength(1);
    const sentMessage = sentMessages[0] as ClientToBffContextValuesMessage;
    expect(sentMessage.type).toBe(ClientToBffType.ContextValues);
    expect(sentMessage.target).toBe(contextId);
    expect(sentMessage.payload).toEqual(clientChange);

    // Повторная установка того же значения не должна ни триггерить change$, ни отправлять сообщение
    sentMessages.length = 0;
    service.setValues(contextId, clientChange);

    expect(changeEvents).toHaveLength(1);
    expect(sentMessages).toHaveLength(0);

    sub.unsubscribe();
  });

  it('setValues с sync false пишет зеркало и не шлёт context-values', () => {
    const contextId = 'ctx-client-local-only';
    const sentMessages: ClientToBffMessage[] = [];
    const sub = postman.outcomingMessage$.subscribe((msg) =>
      sentMessages.push(msg),
    );
    const changeEvents: ContextChangeEvent[] = [];
    service.change$.subscribe((event) => changeEvents.push(event));

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, { hovered: false }),
    );
    sentMessages.length = 0;

    service.setValues(contextId, [{ key: 'hovered', value: true }], {
      sync: false,
    });

    expect(service.value(`${contextId}.hovered`)).toBe(true);
    expect(changeEvents).toEqual([
      { contextId, values: [{ key: 'hovered', value: true }] },
    ]);
    expect(sentMessages).toHaveLength(0);

    sub.unsubscribe();
  });

  it('переинстанс init$', () => {
    const contextId = 'ctx-repeat-init';

    const sentMessages: ClientToBffMessage[] = [];
    const sentSub = postman.outcomingMessage$.subscribe((msg) =>
      sentMessages.push(msg),
    );

    const firstInit$ = service.init$(contextId);
    const secondInit$ = service.init$(contextId);

    expect(secondInit$).toBe(firstInit$);
    expect(sentMessages).toHaveLength(1);
    expect(sentMessages[0].type).toBe(ClientToBffType.ContextInit);

    const firstValues: boolean[] = [];
    const firstSubscription = firstInit$.subscribe((value) =>
      firstValues.push(value),
    );
    expect(firstValues).toEqual([]);

    postman.incomingMessage$.next(
      createContextInitMessage(contextId, { value: 1 }),
    );

    expect(firstValues).toEqual([true]);

    sentMessages.length = 0;

    const lateValues: boolean[] = [];
    const lateSubscription = service
      .init$(contextId)
      .subscribe((value) => lateValues.push(value));

    expect(lateValues).toEqual([true]);
    expect(sentMessages).toHaveLength(0);

    firstSubscription.unsubscribe();
    lateSubscription.unsubscribe();
    sentSub.unsubscribe();
  });

  it('отправка только изменённых значений', () => {
    const contextId = 'ctx-partial-update';

    const sentMessages: ClientToBffMessage[] = [];
    const sentSub = postman.outcomingMessage$.subscribe((msg) =>
      sentMessages.push(msg),
    );

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, {
        field: 1,
        nested: { value: 2 },
      }),
    );

    sentMessages.length = 0;

    const changeEvents: ContextChangeEvent[] = [];
    const changeSub = service.change$.subscribe((event) =>
      changeEvents.push(event),
    );

    service.setValues(contextId, [
      { key: 'field', value: 1 },
      { key: 'nested.value', value: 3 },
    ]);

    expect(service.value('ctx-partial-update.nested.value')).toBe(3);
    expect(changeEvents).toEqual([
      { contextId, values: [{ key: 'nested.value', value: 3 }] },
    ]);

    expect(sentMessages).toHaveLength(1);
    const partialUpdateMessage =
      sentMessages[0] as ClientToBffContextValuesMessage;
    expect(partialUpdateMessage.type).toBe(ClientToBffType.ContextValues);
    expect(partialUpdateMessage.target).toBe(contextId);
    expect(partialUpdateMessage.payload).toEqual([
      { key: 'nested.value', value: 3 },
    ]);

    changeSub.unsubscribe();
    sentSub.unsubscribe();
  });

  it('рекурсивная подстановка плейсхолдеров', () => {
    const contextId = 'ctx-recursive-placeholders';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, {
        finalValue: 'resolved',
        secondLevel: '@{ctx-recursive-placeholders.finalValue}',
        firstLevel: '@{ctx-recursive-placeholders.secondLevel}',
      }),
    );

    const replaced = service.replacePlaceholders(
      'Start @{ctx-recursive-placeholders.firstLevel} end',
    );
    expect(replaced).toBe('Start resolved end');

    const firstLevelValue = service.value(
      'ctx-recursive-placeholders.firstLevel',
    );
    const resolvedValue = service.replacePlaceholders(String(firstLevelValue));
    expect(resolvedValue).toBe('resolved');
  });

  it('литерал по умолчанию для плейсхолдера', () => {
    const contextId = 'ctx-default-literal';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, {
        existing: 'value',
      }),
    );

    const result = service.replacePlaceholders(
      `prefix @{${contextId}.missingKey=fallback literal} suffix`,
    );

    expect(result).toBe('prefix fallback literal suffix');
  });

  it('удаление контекста по сообщению с сервера', () => {
    const contextId = 'ctx-destroy';

    service.init$(contextId);
    postman.incomingMessage$.next(
      createContextInitMessage(contextId, { field: 1 }),
    );

    expect(service.loaded(contextId)).toBe(true);

    postman.incomingMessage$.next(createContextDestroyMessage(contextId));

    expect(service.loaded(contextId)).toBe(false);
  });

  describe('отложенное уничтожение (holds)', () => {
    it('context-destroy при holdCount > 0 оставляет snapshot', () => {
      const contextId = 'ctx-pending';

      service.init$(contextId);
      postman.incomingMessage$.next(
        createContextInitMessage(contextId, { field: 'x' }),
      );
      retainContext(contextId);

      postman.incomingMessage$.next(createContextDestroyMessage(contextId));

      expect(service.loaded(contextId)).toBe(true);
      expect(service.isPendingDestroy(contextId)).toBe(true);
      expect(service.value(`${contextId}.field`)).toBe('x');
    });

    it('release после pending evict контекст', () => {
      const contextId = 'ctx-pending-release';

      service.init$(contextId);
      postman.incomingMessage$.next(
        createContextInitMessage(contextId, { n: 1 }),
      );
      retainContext(contextId);
      postman.incomingMessage$.next(createContextDestroyMessage(contextId));

      releaseContext(contextId);

      expect(service.loaded(contextId)).toBe(false);
    });

    it('setValues на pending не шлёт context-values на BFF', () => {
      const contextId = 'ctx-pending-sync';
      const sentMessages: ClientToBffMessage[] = [];
      const sub = postman.outcomingMessage$.subscribe((msg) =>
        sentMessages.push(msg),
      );

      service.init$(contextId);
      postman.incomingMessage$.next(
        createContextInitMessage(contextId, { field: 0 }),
      );
      retainContext(contextId);
      postman.incomingMessage$.next(createContextDestroyMessage(contextId));

      const before = sentMessages.length;
      service.setValues(contextId, [{ key: 'field', value: 1 }]);

      const outValues = sentMessages
        .slice(before)
        .filter((m) => isType(ClientToBffType.ContextValues)(m));
      expect(outValues).toHaveLength(0);
      expect(service.value(`${contextId}.field`)).toBe(1);

      sub.unsubscribe();
    });

    it('context-init снимает pending и заменяет values', () => {
      const contextId = 'ctx-reinit';

      service.init$(contextId);
      postman.incomingMessage$.next(
        createContextInitMessage(contextId, { field: 'old' }),
      );
      retainContext(contextId);
      postman.incomingMessage$.next(createContextDestroyMessage(contextId));

      postman.incomingMessage$.next(
        createContextInitMessage(contextId, { field: 'new' }),
      );

      expect(service.isPendingDestroy(contextId)).toBe(false);
      expect(service.value(`${contextId}.field`)).toBe('new');
    });

    it('init$ для pending не шлёт ContextInitMessage на BFF', () => {
      const contextId = 'ctx-pending-init';
      const sentMessages: ClientToBffMessage[] = [];
      const sub = postman.outcomingMessage$.subscribe((msg) =>
        sentMessages.push(msg),
      );

      service.init$(contextId);
      postman.incomingMessage$.next(
        createContextInitMessage(contextId, { ok: true }),
      );
      retainContext(contextId);
      postman.incomingMessage$.next(createContextDestroyMessage(contextId));

      const before = sentMessages.length;
      service.init$(contextId).subscribe();

      const initRequests = sentMessages
        .slice(before)
        .filter((m) => isType(ClientToBffType.ContextInit)(m));
      expect(initRequests).toHaveLength(0);

      sub.unsubscribe();
    });
  });
});
