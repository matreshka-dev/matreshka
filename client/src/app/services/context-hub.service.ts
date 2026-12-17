import { inject, Injectable } from '@angular/core';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import { type ContextInitMessage as BffToClientContextInitMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/context/context-init-message';
import {
  type ContextDestroyMessage,
  type ContextDiffNode,
  type ContextValuesMessage,
} from '@matreshka/client-bff-protocol/messages/bff-to-client/context/index';
import { createContextInitMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/context/context-init-message';
import { createContextValuesMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/context/context-values-message';
import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { fetchFromObject } from '@matreshka/shared/utils/fetch-from-object';
import {
  applyContextDiff,
  ContextDiffError,
} from '@matreshka/shared/utils/objects-diff';
import { parseContextPath } from '@matreshka/shared/utils/parse-context-path';
import { replaceContextPlaceholders } from '@matreshka/shared/utils/replace-context-placeholders';
import { setObjectProperty } from '@matreshka/shared/utils/set-object-property';
import {
  BehaviorSubject,
  filter,
  map,
  ReplaySubject,
  Subject,
  Subscription,
} from 'rxjs';
import { ContextChangeEvent } from '../types/context-change-event';
import { ComponentContextDependencyHolds } from './component-hub/component-context-dependency-holds';
import { PostmanService } from './postman.service';
export class ContextNotLoadedError extends Error {
  constructor(
    readonly contextId: string,
    readonly key: string,
  ) {
    super(
      `Trying to access context ${contextId} which is not loaded. Key: ${key}`,
    );
    this.name = 'ContextNotLoadedError';
  }
}

class Context {
  values$!: BehaviorSubject<object>;
  private readonly _change$ = new Subject<{ key: string; value: unknown }[]>();
  private postman!: PostmanService;
  private id!: string;
  private needSync = true;
  private subscription?: Subscription;
  /** BFF уже уничтожил контекст; на клиенте остаётся snapshot до evict. */
  private pendingDestroy = false;
  /** Исходящий context-values на BFF (выключается при pendingDestroy). */
  private syncToBff = true;

  init(postman: PostmanService, id: string, values: object) {
    this.postman = postman;
    this.id = id;
    this.values$ = new BehaviorSubject<object>(values);
    this.pendingDestroy = false;
    this.syncToBff = true;
    this.subscription = this.postman.incomingMessage$
      .pipe(
        filter(
          (message): message is ContextValuesMessage =>
            isType(BffToClientType.ContextValues)(message) &&
            message.target === this.id,
        ),
        map((message) => message.payload),
      )
      .subscribe((payload) => {
        this.needSync = false;
        try {
          this.applyServerDiff(payload);
        } catch (error) {
          // Битый partial tree не должен рвать подписку и не меняет snapshot.
          if (!(error instanceof ContextDiffError)) {
            throw error;
          }
        } finally {
          this.needSync = true;
        }
      });

    return this;
  }

  destroy() {
    this.subscription?.unsubscribe();
    this.values$?.complete();
  }

  change$() {
    return this._change$;
  }

  isPendingDestroy() {
    return this.pendingDestroy;
  }

  /** После context-destroy с BFF: только чтение snapshot, без sync на сервер. */
  markPendingDestroyFromServer() {
    this.pendingDestroy = true;
    this.syncToBff = false;
  }

  private emitChange(values: { key: string; value: unknown }[]) {
    this._change$.next(values);
  }

  value(key: string): unknown {
    return fetchFromObject(this.values$.getValue(), key);
  }

  private applyServerDiff(diff: ContextDiffNode) {
    const current = this.values$.getValue();
    const next: unknown = applyContextDiff(current, diff);
    if (typeof next !== 'object' || next === null) {
      return;
    }
    const changes = deriveContextChanges(diff, next);
    this.values$.next(next);
    if (changes.length > 0) {
      this.emitChange(changes);
    }
  }

  setValues(
    data: { key: string; value: unknown }[],
    options?: { sync?: boolean },
  ) {
    const values = this.values$.getValue();
    const changes: { key: string; value: unknown }[] = [];
    data.forEach((item) => {
      if (fetchFromObject(values, item.key) !== item.value) {
        changes.push(item);
      }
    });
    changes.forEach((item) => {
      setObjectProperty(values, item.key, item.value);
    });
    if (
      options?.sync !== false &&
      this.needSync &&
      this.syncToBff &&
      changes.length > 0
    ) {
      this.postman.outcomingMessage$.next(
        createContextValuesMessage(this.id, changes),
      );
    }
    this.values$.next(values);
    if (changes.length > 0) {
      this.emitChange(changes);
    }
  }
}

@Injectable({
  providedIn: 'root',
})
export class ContextHubService {
  private contextMap: Map<string, Context> = new Map();
  private readonly contextConsumers = inject(ComponentContextDependencyHolds);
  private postman = inject(PostmanService);
  private readonly changeSubject = new Subject<ContextChangeEvent>();
  readonly change$ = this.changeSubject.asObservable();
  private contextInitMap = new Map<string, ReplaySubject<true>>();

  constructor() {
    this.contextConsumers.bindEvictHandler((contextId) =>
      this.tryEvictAfterRelease(contextId),
    );

    this.postman.incomingMessage$
      .pipe(
        filter((message): message is BffToClientContextInitMessage =>
          isType(BffToClientType.ContextInit)(message),
        ),
      )
      .subscribe((message: BffToClientContextInitMessage) => {
        this.applyContextInit(message.target, message.payload);
      });

    this.postman.incomingMessage$
      .pipe(
        filter((message): message is ContextDestroyMessage =>
          isType(BffToClientType.ContextDestroy)(message),
        ),
      )
      .subscribe((message) => {
        this.requestDestroyFromServer(message.target);
      });
  }

  private applyContextInit(contextId: string, values: object) {
    const subject =
      this.contextInitMap.get(contextId) || new ReplaySubject<true>(1);
    if (!this.contextInitMap.has(contextId)) {
      this.contextInitMap.set(contextId, subject);
    }
    const previousContext = this.contextMap.get(contextId);
    previousContext?.destroy();

    const context = new Context().init(this.postman, contextId, values);
    context.change$().subscribe((values) => {
      this.changeSubject.next({ contextId, values });
    });
    this.contextMap.set(contextId, context);
    // Инициализация не проходит через setValues → подписчики change$ (инпуты) иначе
    // не подхватывают значения, если смонтировались в том же цикле, что и ContextInit.
    this.changeSubject.next({ contextId, values: [] });
    subject.next(true);
  }

  /**
   * BFF сообщил context-destroy: сразу evict, если нет holds;
   * иначе помечаем pending и держим snapshot для UI.
   */
  requestDestroyFromServer(contextId: string) {
    const context = this.contextMap.get(contextId);
    if (!context) {
      return;
    }
    if (this.contextConsumers.holdCount(contextId) > 0) {
      context.markPendingDestroyFromServer();
      return;
    }
    this.evictContext(contextId);
  }

  /** Физически удалить контекст из hub (после evict или когда holds = 0). */
  private evictContext(contextId: string) {
    this.contextMap.get(contextId)?.destroy();
    this.contextMap.delete(contextId);
    this.contextInitMap.delete(contextId);
  }

  /** После release: если сервер уже уничтожил id и holds не осталось — evict. */
  private tryEvictAfterRelease(contextId: string) {
    const context = this.contextMap.get(contextId);
    if (context?.isPendingDestroy()) {
      this.evictContext(contextId);
    }
  }

  /** @internal для тестов и отладки. */
  holdCount(contextId: string): number {
    return this.contextConsumers.holdCount(contextId);
  }

  /** Сервер уничтожил контекст, на клиенте ещё жив snapshot (есть holds). */
  isPendingDestroy(contextId: string): boolean {
    return this.contextMap.get(contextId)?.isPendingDestroy() ?? false;
  }

  /** Отслеживание инициализации контекста чтобы рендерить компоненты */
  init$(contextId: string): ReplaySubject<true> {
    const pendingSnapshot = this.contextMap.get(contextId);
    if (pendingSnapshot?.isPendingDestroy()) {
      let subject = this.contextInitMap.get(contextId);
      if (!subject) {
        subject = new ReplaySubject<true>(1);
        this.contextInitMap.set(contextId, subject);
      }
      // На BFF контекста уже нет — не шлём ContextInitMessage, snapshot достаточен для ready$.
      subject.next(true);
      return subject;
    }

    const subject =
      this.contextInitMap.get(contextId) || new ReplaySubject<true>(1);
    if (!this.contextInitMap.has(contextId)) {
      this.contextInitMap.set(contextId, subject);
      this.postman.outcomingMessage$.next(
        createContextInitMessage(contextId, {}),
      );
    }
    return subject;
  }

  setValues(
    contextId: string,
    data: { key: string; value: unknown }[],
    options?: { sync?: boolean },
  ) {
    this.contextMap.get(contextId)!.setValues(data, options);
  }

  value(path: string): unknown {
    path = this.replacePlaceholders(path);
    const pathInfo = parseContextPath(path);
    const context = this.contextMap.get(pathInfo.contextId);
    if (!context) {
      throw new ContextNotLoadedError(pathInfo.contextId, pathInfo.key);
    }
    return context.value(pathInfo.key);
  }

  /** true, если контекст в map (включая pendingDestroy snapshot). */
  loaded(contextId: string) {
    return this.contextMap.get(contextId) !== undefined;
  }

  replacePlaceholders(str: string): string {
    return replaceContextPlaceholders(str, (path) => this.value(path));
  }
}

const RESERVED_DIFF_KEYS = new Set(['$set', '$remove', '$move', '$insert']);

function deriveContextChanges(
  diff: ContextDiffNode,
  value: unknown,
  path = '',
): { key: string; value: unknown }[] {
  if (isDiffPrimitive(diff)) {
    return path === '' ? [] : [{ key: path, value }];
  }
  if (Array.isArray(diff)) {
    if (!Array.isArray(value)) {
      return path === '' ? [] : [{ key: path, value }];
    }
    const changes: { key: string; value: unknown }[] = [];
    for (let index = 0; index < diff.length; index++) {
      changes.push(
        ...deriveContextChanges(
          diff[index],
          value[index],
          joinPath(path, String(index)),
        ),
      );
    }
    return changes;
  }
  if (Object.prototype.hasOwnProperty.call(diff, '$set')) {
    return path === '' ? [] : [{ key: path, value }];
  }
  if (Array.isArray(value) && (diff.$remove || diff.$move || diff.$insert)) {
    return path === '' ? [] : [{ key: path, value }];
  }
  const changes: { key: string; value: unknown }[] = [];
  if (!Array.isArray(value) && Array.isArray(diff.$remove)) {
    for (const key of diff.$remove) {
      if (typeof key === 'string') {
        changes.push({ key: joinPath(path, key), value: undefined });
      }
    }
  }
  for (const key of Object.keys(diff)) {
    if (RESERVED_DIFF_KEYS.has(key)) {
      continue;
    }
    const child = diff[key];
    if (child === undefined) {
      continue;
    }
    const childValue: unknown = Array.isArray(value)
      ? (value as unknown[])[Number(key)]
      : (value as Record<string, unknown>)[key];
    changes.push(
      ...deriveContextChanges(child, childValue, joinPath(path, key)),
    );
  }
  return changes;
}

function isDiffPrimitive(
  value: ContextDiffNode,
): value is Exclude<ContextDiffNode, object> {
  return (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  );
}

function joinPath(path: string, key: string): string {
  return path === '' ? key : `${path}.${key}`;
}
