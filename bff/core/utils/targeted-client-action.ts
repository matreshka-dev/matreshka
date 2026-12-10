import { type AnyClientToBffMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-message";
import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import {
  isTargeted,
  isType,
} from "@matreshka/client-bff-protocol/messages/message";
import { filter, take } from "rxjs";
import { Client } from "../session/client";
import { incomingMessageObserver } from "./incoming-message-observer";

export type TargetedClientActionTerminal<T> = {
  next: (value: T) => void;
  error: (error: Error) => void;
  complete: () => void;
  closed: () => boolean;
};

export type TargetedClientActionConfig<T> = {
  scopePrefix: string;
  start: (scope: string, client: Client) => void;
  parseSuccess?: (message: AnyClientToBffMessage) => T | undefined;
  parseFailure?: (message: AnyClientToBffMessage) => Error | undefined;
};

export function createTargetedActionScope(prefix: string): string {
  return prefix + crypto.randomUUID();
}

export function startTargetedClientAction<T>(
  client: Client,
  config: TargetedClientActionConfig<T>,
  terminal: TargetedClientActionTerminal<T>,
): { scope: string; teardown: () => void } {
  const scope = createTargetedActionScope(config.scopePrefix);
  let finalized = false;

  const teardown = () => {
    if (finalized) {
      return;
    }
    finalized = true;
    subscription.unsubscribe();
    destroySubscription.unsubscribe();
  };

  const finish = (notify: () => void) => {
    notify();
    teardown();
  };

  const subscription = client.incomingMessage$
    .pipe(
      filter((message) => isTargeted(message) && message.target === scope),
      take(1),
    )
    .subscribe(
      incomingMessageObserver(client, (message) => {
        if (isType(ClientToBffType.Error)(message)) {
          finish(() => terminal.error(new Error(message.payload.message)));
          return;
        }
        if (isType(ClientToBffType.ActionCompleted)(message)) {
          finish(() => {
            terminal.next(undefined as T);
            terminal.complete();
          });
          return;
        }
        const failure = config.parseFailure?.(message);
        if (failure) {
          finish(() => terminal.error(failure));
          return;
        }
        const value = config.parseSuccess?.(message);
        if (value !== undefined) {
          finish(() => {
            terminal.next(value);
            terminal.complete();
          });
        }
      }),
    );

  const destroySubscription = client.destroy$.subscribe(() => {
    if (!terminal.closed()) {
      terminal.complete();
    }
    teardown();
  });

  config.start(scope, client);

  return { scope, teardown };
}
