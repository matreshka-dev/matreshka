import { type BffToClientMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-message";
import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import { type PlatformSetToolsMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-set-tools-message";
import { type WebMcpToolResultMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/webmcp/web-mcp-tool-result-message";
import { createActionCompletedMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/action-completed-message";
import { createWebMcpToolCallMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/webmcp/web-mcp-tool-call-message";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
import { firstValueFrom } from "rxjs";
import { describe, expect, it } from "vitest";
import { webMcpTool } from "../../../components/webmcp/web-mcp-tool";
import { Client } from "../../../core/session/client";
import { BrowserPlatform } from "../../targets/browser";

async function flushMicrotasks(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("Platform WebMCP tools", () => {
  it("сохраняет список, шлёт метаданные без execute и отвечает на вызов", async () => {
    const client = new Client();
    const platform = new BrowserPlatform(client);
    const outgoing: BffToClientMessage[] = [];
    client.outcomingMessage$.subscribe((message) => outgoing.push(message));
    let calls = 0;
    const tool = webMcpTool({
      name: "get_location",
      description: "Координаты",
      execute: async () => {
        calls += 1;
        return "55,37";
      },
    });

    const done = firstValueFrom(platform.setTools([tool]));
    const sent = outgoing.find((message): message is PlatformSetToolsMessage =>
      isType(BffToClientType.PlatformSetTools)(message),
    );

    expect(platform.getTools()).toEqual([tool]);
    expect(sent?.payload.tools).toEqual([
      {
        id: tool.id,
        name: "get_location",
        description: "Координаты",
        annotations: [],
      },
    ]);
    expect(JSON.stringify(sent?.payload)).not.toContain("execute");
    if (!sent) {
      return;
    }
    client.incomingMessage$.next(createActionCompletedMessage(sent.target));
    await done;

    const call = createWebMcpToolCallMessage(tool.id);
    client.incomingMessage$.next(call);
    await flushMicrotasks();

    expect(calls).toBe(1);
    const result = outgoing.find(
      (message): message is WebMcpToolResultMessage =>
        isType(BffToClientType.WebMcpToolResult)(message),
    );
    expect(result?.target).toBe(tool.id);
    expect(result?.payload).toEqual({ result: "55,37", callId: call.id });
  });

  it("повторный setTools забывает старый id, пустой список очищает", async () => {
    const client = new Client();
    const platform = new BrowserPlatform(client);
    const outgoing: BffToClientMessage[] = [];
    client.outcomingMessage$.subscribe((message) => outgoing.push(message));
    let firstCalls = 0;
    const first = webMcpTool({
      name: "first",
      description: "Первый",
      execute: async () => {
        firstCalls += 1;
        return "first";
      },
    });
    const second = webMcpTool({
      name: "second",
      description: "Второй",
      execute: async () => "second",
    });

    const firstDone = firstValueFrom(platform.setTools([first]));
    const firstSent = outgoing.find(
      (message): message is PlatformSetToolsMessage =>
        isType(BffToClientType.PlatformSetTools)(message),
    );
    if (!firstSent) {
      throw new Error("setTools did not send a message");
    }
    client.incomingMessage$.next(
      createActionCompletedMessage(firstSent.target),
    );
    await firstDone;

    outgoing.length = 0;
    const secondDone = firstValueFrom(platform.setTools([second]));
    expect(platform.getTools().map((tool) => tool.id)).toEqual([second.id]);
    const secondSent = outgoing.find(
      (message): message is PlatformSetToolsMessage =>
        isType(BffToClientType.PlatformSetTools)(message),
    );
    if (!secondSent) {
      throw new Error("setTools did not send a message");
    }
    client.incomingMessage$.next(
      createActionCompletedMessage(secondSent.target),
    );
    await secondDone;

    client.incomingMessage$.next(createWebMcpToolCallMessage(first.id));
    await flushMicrotasks();
    expect(firstCalls).toBe(0);
    expect(
      outgoing.some((message) =>
        isType(BffToClientType.WebMcpToolResult)(message),
      ),
    ).toBe(false);

    outgoing.length = 0;
    const clearDone = firstValueFrom(platform.setTools([]));
    const clearSent = outgoing.find(
      (message): message is PlatformSetToolsMessage =>
        isType(BffToClientType.PlatformSetTools)(message),
    );
    expect(platform.getTools()).toEqual([]);
    expect(clearSent?.payload.tools).toEqual([]);
    if (!clearSent) {
      return;
    }
    client.incomingMessage$.next(
      createActionCompletedMessage(clearSent.target),
    );
    await clearDone;
  });
});
