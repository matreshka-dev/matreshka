import { createAppBackMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/app/app-back-message";
import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import {
  isComponentCommandMessage,
  isPingableComponentCommandMessage,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/component-command-message";
import { createDialogCloseMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/components/dialog/dialog-close-message";
import { createForEachSyncComponentsMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/components/for-each/for-each-sync-components-message";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
import {
  isPingableMessage,
  isReliableMessage,
} from "@matreshka/client-bff-protocol/messages/reliable-delivery";
import { bffToClientMessageSchema } from "@matreshka/client-bff-protocol/schemas";
import { describe, expect, it } from "vitest";

describe("Component command messages", () => {
  it("лёгкие команды компоненту pingable и проходят isComponentCommandMessage", () => {
    const message = createDialogCloseMessage("dialog-1", {
      actionScope: "component-action-test",
    });

    expect(isPingableComponentCommandMessage(message)).toBe(true);
    expect(isComponentCommandMessage(message)).toBe(true);
    expect(isReliableMessage(message)).toBe(true);
    expect(isPingableMessage(message)).toBe(true);
  });

  it("после parse wire payload actionScope остаётся строкой", () => {
    const outgoing = createDialogCloseMessage("dialog-1", {
      actionScope: "component-action-test",
    });
    const parsed = bffToClientMessageSchema.parse(
      JSON.parse(JSON.stringify(outgoing)),
    );

    expect(isType(BffToClientType.DialogClose)(parsed)).toBe(true);
    if (isType(BffToClientType.DialogClose)(parsed)) {
      expect(parsed.payload.actionScope).toBe("component-action-test");
    }
  });

  it("ForEachSync reliable, но не pingable", () => {
    const message = createForEachSyncComponentsMessage("for-each-1", {
      order: [],
      upserts: [],
    });

    expect(isComponentCommandMessage(message)).toBe(true);
    expect(isReliableMessage(message)).toBe(true);
    expect(isPingableMessage(message)).toBe(false);
  });

  it("не считает обычные app-сообщения командами компоненту", () => {
    expect(isComponentCommandMessage(createAppBackMessage())).toBe(false);
  });
});
