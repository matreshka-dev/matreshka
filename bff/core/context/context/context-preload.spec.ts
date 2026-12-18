import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
import { describe, expect, it } from "vitest";
import { Client } from "../../session/client";
import { createContext } from "./context";

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

describe("Context preload", () => {
  it("не шлёт context-init отключившемуся клиенту после медленного init", async () => {
    const client = new Client();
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

    context.authorizeClient(client);
    client.destroy$.next();
    await sleep(60);

    expect(
      sent.filter((message) => isType(BffToClientType.ContextInit)(message)),
    ).toEqual([]);
    expect(context.isDestroyed()).toBe(false);
  });
});
