import type {
  AnyMessage,
  Targeted,
} from "@matreshka/client-bff-protocol/messages/message";
import {
  catchError,
  concatMap,
  EMPTY,
  from,
  Subject,
  Subscription,
} from "rxjs";
import type { Client } from "../../session/client";

type TargetedMessage = Targeted<AnyMessage>;

/** Очередь входящих targeted-сообщений всех клиентов: последовательная обработка. */
export class ContextIncomingQueue {
  private readonly input$ = new Subject<{
    client: Client;
    message: TargetedMessage;
  }>();
  private readonly subscription: Subscription;

  constructor(
    handle: (client: Client, message: TargetedMessage) => Promise<void>,
  ) {
    this.subscription = this.input$
      .pipe(
        concatMap(({ client, message }) =>
          from(handle(client, message)).pipe(
            catchError((error) => {
              client.error$.next(error);
              return EMPTY;
            }),
          ),
        ),
      )
      .subscribe();
  }

  push(client: Client, message: TargetedMessage) {
    this.input$.next({ client, message });
  }

  dispose() {
    this.input$.complete();
    this.subscription.unsubscribe();
  }
}
