import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import { createDialogCloseMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/components/dialog/dialog-close-message";
import { createActionCompletedMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/action-completed-message";
import { createErrorMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/error-message";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
import { describe, expect, it } from "vitest";
import { Client } from "../../../core";
import { targetedClientComponentAction } from "./targeted-client-component-action";

describe("targetedClientComponentAction", () => {
  it("завершается ActionCompletedMessage с тем же scope", async () => {
    const client = new Client();
    client.outcomingMessage$.subscribe((outgoing) => {
      if (isType(BffToClientType.DialogClose)(outgoing)) {
        queueMicrotask(() => {
          client.incomingMessage$.next(
            createActionCompletedMessage(outgoing.payload.actionScope),
          );
        });
      }
    });
    await new Promise<void>((resolve, reject) => {
      targetedClientComponentAction(client, (actionScope) =>
        createDialogCloseMessage("dialog-1", { actionScope }),
      ).subscribe({
        next: () => resolve(),
        error: reject,
      });
    });
  });

  it("завершается ошибкой по ErrorMessage", async () => {
    const client = new Client();
    client.outcomingMessage$.subscribe((outgoing) => {
      if (isType(BffToClientType.DialogClose)(outgoing)) {
        queueMicrotask(() => {
          client.incomingMessage$.next(
            createErrorMessage(outgoing.payload.actionScope, {
              message: "fail",
            }),
          );
        });
      }
    });
    const error = await new Promise<Error>((resolve) => {
      targetedClientComponentAction(client, (actionScope) =>
        createDialogCloseMessage("dialog-1", { actionScope }),
      ).subscribe({
        error: (err) => resolve(err as Error),
      });
    });
    expect(error.message).toBe("fail");
  });
});
