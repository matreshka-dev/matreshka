import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
import { Subject } from "rxjs";
import { describe, expect, it } from "vitest";
import { createContext } from "./context";

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

describe("Context preload", () => {
  it("не шлёт context-init отключившемуся клиенту после медленного init", async () => {
    const client = {
      destroy$: new Subject<void>(),
      incomingMessage$: new Subject<unknown>(),
      outcomingMessage$: new Subject<unknown>(),
      error$: { next: () => {} },
    };
    const sent: unknown[] = [];
    client.outcomingMessage$.subscribe((message) => sent.push(message));

    const context = createContext({
      preload: true,
      persistent: true,
      data: async () => {
        await sleep(40);
        return { name: "loaded" };
      },
    });

    context.authorizeClient(client as any);
    client.destroy$.next(undefined);
    await sleep(60);

    expect(
      sent.filter((message) => isType(BffToClientType.ContextInit)(message)),
    ).toEqual([]);
    expect(context.isDestroyed()).toBe(false);
  });
});
