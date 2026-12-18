import { PlatformId } from "@matreshka/client-bff-protocol/enums/platform-id";
import { createAppPageMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/app/app-page-message";
import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import { createClientToBffMessageReceivedMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/message-received-message";
import type { ClientState } from "@matreshka/client-bff-protocol/types/client-state";
import { BehaviorSubject, firstValueFrom, Subject, take } from "rxjs";
import { describe, expect, it } from "vitest";
import { Client } from "../../core";
import { clientBackPlatformAction } from "./client-back-platform-action";

function createClientStub(initialState: ClientState) {
  return {
    state$: new BehaviorSubject(initialState),
    outcomingMessage$: new Subject(),
    incomingMessage$: new Subject(),
    destroy$: new Subject<void>(),
  } as unknown as Client;
}

const baseState = (): ClientState => ({
  route: { visitedAt: 1, path: "profile", query: {} },
  storage: {},
  language: "ru",
  userAgent: "test",
  prefersColorScheme: "light",
  platform: { id: PlatformId.WebBrowser, payload: {} },
});

describe("clientBackPlatformAction", () => {
  it("завершается после смены route и receipt page", async () => {
    const client = createClientStub(baseState());
    const backPromise = firstValueFrom(client.outcomingMessage$.pipe(take(1)));
    const resultPromise = firstValueFrom(clientBackPlatformAction(client));

    expect((await backPromise).type).toBe(BffToClientType.AppBack);

    client.state$.next({
      ...baseState(),
      route: { visitedAt: 2, path: "home", query: {} },
    });

    const page = createAppPageMessage({ id: "page-1" } as never);
    client.outcomingMessage$.next(page);
    client.incomingMessage$.next(
      createClientToBffMessageReceivedMessage({ id: page.id, attempt: 1 }),
    );

    await expect(resultPromise).resolves.toBeUndefined();
  });
});
