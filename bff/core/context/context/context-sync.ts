import {
  ContextValuesMessage as BffToClientContextValuesMessage,
  type ContextDiffBranch,
  type ContextDiffNode,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/context/index";
import { JsonObject } from "@matreshka/client-bff-protocol/types/json";
import { BehaviorSubject, Observable, ReplaySubject, Subscription } from "rxjs";
import type { Client } from "../../session/client";
import { ContextUpdateDelivery } from "../../types/context-update-delivery";
import {
  createContextDiff,
  isContextDiffBranch,
  isEmptyContextDiff,
} from "../diff";

export type ContextSyncOptions = {
  contextId: string;
  /** Клиенты, привязанные к контексту. */
  getClients: () => Iterable<Client>;
  /** Рассылку diff нужно подавить (идёт загрузка начальных данных). */
  isSuppressed: () => boolean;
};

function hasChanges(
  diff: ContextDiffNode | undefined,
): diff is ContextDiffBranch {
  return !!diff && isContextDiffBranch(diff) && !isEmptyContextDiff(diff);
}

function completedDelivery(): Observable<ContextUpdateDelivery> {
  const result$ = new ReplaySubject<ContextUpdateDelivery>(1);
  result$.next({ delivered: [] });
  result$.complete();
  return result$.asObservable();
}

/** Синхронизация данных контекста с клиентами: diff, получатели, ожидание доставки. */
export class ContextSync<T extends JsonObject> {
  private subscription?: Subscription;
  /** Копия предыдущих данных: pairwise() путает prev/active при мутации объекта. */
  private prevData?: T;
  /** Серверный set/replace/update сам отправил diff; подписка повторять не должна. */
  private skipNext = false;
  /** Изменение пришло от этого клиента — ему diff не отправляется. */
  private changedBy?: Client;

  constructor(private readonly options: ContextSyncOptions) {}

  /** Подписка на изменения данных вне серверных set/replace/update. */
  attach(data$: BehaviorSubject<T>) {
    this.subscription?.unsubscribe();
    this.subscription = data$.subscribe((data) => {
      if (this.skipNext) {
        this.skipNext = false;
        this.prevData = structuredClone(data);
        return;
      }
      // Во время init() не шлём diff: первая установка данных не рассылается.
      if (!this.options.isSuppressed() && this.prevData) {
        const diff = createContextDiff(this.prevData, data);
        if (hasChanges(diff)) {
          for (const client of this.recipients()) {
            client.outcomingMessage$.next(
              new BffToClientContextValuesMessage(this.options.contextId, diff),
            );
          }
        }
      }
      this.changedBy = undefined;
      this.prevData = structuredClone(data);
    });
  }

  /** Следующее изменение инициировано клиентом — ему diff не нужен. */
  markChangedBy(client: Client) {
    this.changedBy = client;
  }

  /**
   * Серверное обновление: считает diff, вызывает `publish` (запись в data$)
   * и ждёт доставки получателям.
   */
  commit(
    prev: T,
    next: T,
    publish: () => void,
  ): Observable<ContextUpdateDelivery> {
    const diff = createContextDiff(prev, next);
    this.skipNext = true;
    publish();
    return this.deliver(diff);
  }

  dispose() {
    this.subscription?.unsubscribe();
    this.subscription = undefined;
    this.changedBy = undefined;
    this.prevData = undefined;
  }

  private recipients(): Client[] {
    return [...this.options.getClients()].filter(
      (client) => client !== this.changedBy,
    );
  }

  private deliver(
    diff: ContextDiffNode | undefined,
  ): Observable<ContextUpdateDelivery> {
    const recipients = this.recipients();
    this.changedBy = undefined;
    if (!hasChanges(diff) || recipients.length === 0) {
      return completedDelivery();
    }

    const result$ = new ReplaySubject<ContextUpdateDelivery>(recipients.length);
    const delivered: Client[] = [];
    let finalized = false;
    const subscriptions = new Subscription();

    const finishError = (error: unknown) => {
      if (finalized) return;
      finalized = true;
      subscriptions.unsubscribe();
      result$.error(error);
    };

    const finishSuccess = (client: Client) => {
      if (finalized) return;
      delivered.push(client);
      result$.next({ delivered: [...delivered] });
      if (delivered.length === recipients.length) {
        finalized = true;
        subscriptions.unsubscribe();
        result$.complete();
      }
    };

    for (const client of recipients) {
      const message = new BffToClientContextValuesMessage(
        this.options.contextId,
        diff,
      );
      subscriptions.add(
        client.waitForDelivery(message).subscribe({
          next: () => finishSuccess(client),
          error: finishError,
        }),
      );
      client.outcomingMessage$.next(message);
    }

    return result$.asObservable();
  }
}
