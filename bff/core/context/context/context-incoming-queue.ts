import type { TargetedClientToBffMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-message";
import {
  catchError,
  concatMap,
  EMPTY,
  from,
  Subject,
  Subscription,
} from "rxjs";
import type { Client } from "../../session/client";

/** Очередь входящих targeted-сообщений всех клиентов: последовательная обработка. */
export class ContextIncomingQueue {
  private readonly input$ = new Subject<{
    client: Client;
    message: TargetedClientToBffMessage;
  }>();
  private readonly subscription: Subscription;

  constructor(
    handle: (
      client: Client,
      message: TargetedClientToBffMessage,
    ) => Promise<void>,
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

  push(client: Client, message: TargetedClientToBffMessage) {
    this.input$.next({ client, message });
  }

  dispose() {
    this.input$.complete();
    this.subscription.unsubscribe();
  }
}
