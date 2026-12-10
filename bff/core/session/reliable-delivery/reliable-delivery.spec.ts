import {
  type AppBackMessage,
  createAppBackMessage,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/app/app-back-message";
import { type BffToClientMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-message";
import { BffToClientType } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type";
import {
  type BffToClientMessageReceivedMessage,
  createBffToClientMessageReceivedMessage,
} from "@matreshka/client-bff-protocol/messages/bff-to-client/message-received-message";
import { type ClientToBffMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-message";
import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import {
  type ComponentLeaveMessage,
  createComponentLeaveMessage,
} from "@matreshka/client-bff-protocol/messages/client-to-bff/components/component-leave-message";
import { createClientToBffMessageReceivedMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/message-received-message";
import {
  isType,
  nextAttempt,
} from "@matreshka/client-bff-protocol/messages/message";
import { ReliableDelivery } from "@matreshka/client-bff-protocol/messages/reliable-delivery";
import {
  bffToClientMessageSchema,
  clientToBffMessageSchema,
} from "@matreshka/client-bff-protocol/schemas";
import { BehaviorSubject } from "rxjs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Client } from "../client";

describe("ReliableDelivery", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("восстанавливает id и attempt при parse для reliable-сообщений", () => {
    const outgoing = createAppBackMessage();
    nextAttempt(outgoing);

    const parsedBff = bffToClientMessageSchema.parse(outgoing);
    expect(parsedBff.type).toBe(BffToClientType.AppBack);
    expect((parsedBff as AppBackMessage).id).toBe(outgoing.id);
    expect((parsedBff as AppBackMessage).attempt).toBe(2);

    const clientOutgoing = createComponentLeaveMessage("entry-1");
    nextAttempt(clientOutgoing);

    const parsedClient = clientToBffMessageSchema.parse(clientOutgoing);
    expect(parsedClient.type).toBe(ClientToBffType.ComponentLeave);
    expect((parsedClient as ComponentLeaveMessage).id).toBe(clientOutgoing.id);
    expect((parsedClient as ComponentLeaveMessage).attempt).toBe(2);
  });

  it("повторно отправляет reliable-сообщение и считает пинг только для текущей попытки", () => {
    vi.useFakeTimers();

    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    const sentMessages: ClientToBffMessage[] = [];
    let delivery!: ReliableDelivery<BffToClientMessage, ClientToBffMessage>;

    const emitOutgoing = (message: ClientToBffMessage) => {
      delivery.observeOutgoing(message);
      sentMessages.push(message);
    };

    delivery = new ReliableDelivery({
      emitOutgoing,
      createReceipt: (payload) =>
        createClientToBffMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(BffToClientType.BffToClientMessageReceived)(message),
      ping$,
    });

    const outgoing = createComponentLeaveMessage("entry-1");
    emitOutgoing(outgoing);

    vi.advanceTimersByTime(2_000);

    expect(sentMessages).toHaveLength(2);
    expect(outgoing.attempt).toBe(2);

    delivery.handleIncoming(
      createBffToClientMessageReceivedMessage({
        id: outgoing.id,
        attempt: 1,
      }),
    );

    expect(ping$.getValue()).toBeUndefined();

    vi.advanceTimersByTime(10_000);
    expect(sentMessages).toHaveLength(2);
  });

  it("обновляет пинг, когда подтверждение относится к текущей попытке", () => {
    vi.useFakeTimers();

    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    let delivery!: ReliableDelivery<BffToClientMessage, ClientToBffMessage>;

    const emitOutgoing = (message: ClientToBffMessage) => {
      delivery.observeOutgoing(message);
    };

    delivery = new ReliableDelivery({
      emitOutgoing,
      createReceipt: (payload) =>
        createClientToBffMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(BffToClientType.BffToClientMessageReceived)(message),
      ping$,
    });

    const outgoing = createComponentLeaveMessage("entry-2");
    emitOutgoing(outgoing);

    vi.advanceTimersByTime(123);

    delivery.handleIncoming(
      createBffToClientMessageReceivedMessage({
        id: outgoing.id,
        attempt: outgoing.attempt,
      }),
    );

    expect(ping$.getValue()).toBe(123);
  });

  it("waitForReceipt эмитит success после receipt для outgoing reliable-message", () => {
    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    let delivery!: ReliableDelivery<BffToClientMessage, ClientToBffMessage>;

    const emitOutgoing = (message: ClientToBffMessage) => {
      delivery.observeOutgoing(message);
    };

    delivery = new ReliableDelivery({
      emitOutgoing,
      createReceipt: (payload) =>
        createClientToBffMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(BffToClientType.BffToClientMessageReceived)(message),
      ping$,
    });

    const outgoing = createComponentLeaveMessage("entry-wait");
    let nextCalls = 0;
    let completed = false;

    delivery.waitForReceipt(outgoing).subscribe({
      next: () => {
        nextCalls += 1;
      },
      complete: () => {
        completed = true;
      },
    });

    emitOutgoing(outgoing);
    expect(nextCalls).toBe(0);
    expect(completed).toBe(false);

    delivery.handleIncoming(
      createBffToClientMessageReceivedMessage({
        id: outgoing.id,
        attempt: outgoing.attempt,
      }),
    );

    expect(nextCalls).toBe(1);
    expect(completed).toBe(true);
  });

  it("waitForReceipt сразу завершается для non-reliable сообщения", () => {
    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    const delivery = new ReliableDelivery<
      BffToClientMessage,
      ClientToBffMessage
    >({
      emitOutgoing: () => {},
      createReceipt: (payload) =>
        createClientToBffMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(BffToClientType.BffToClientMessageReceived)(message),
      ping$,
    });

    const outgoing = createClientToBffMessageReceivedMessage({
      id: "not-reliable",
      attempt: 1,
    });
    let nextCalls = 0;
    let completed = false;

    delivery.waitForReceipt(outgoing).subscribe({
      next: () => {
        nextCalls += 1;
      },
      complete: () => {
        completed = true;
      },
    });

    expect(nextCalls).toBe(1);
    expect(completed).toBe(true);
  });

  it("pause останавливает retry до resume", () => {
    vi.useFakeTimers();

    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    const sentMessages: ClientToBffMessage[] = [];
    let delivery!: ReliableDelivery<BffToClientMessage, ClientToBffMessage>;

    const emitOutgoing = (message: ClientToBffMessage) => {
      delivery.observeOutgoing(message);
      sentMessages.push(message);
    };

    delivery = new ReliableDelivery({
      emitOutgoing,
      createReceipt: (payload) =>
        createClientToBffMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(BffToClientType.BffToClientMessageReceived)(message),
      ping$,
    });

    const outgoing = createComponentLeaveMessage("entry-pause");
    emitOutgoing(outgoing);

    delivery.pause();
    vi.advanceTimersByTime(10_000);

    expect(sentMessages).toHaveLength(1);
  });

  it("сообщение, добавленное в pause, уходит при resume", () => {
    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    const sentMessages: BffToClientMessage[] = [];
    let delivery!: ReliableDelivery<ClientToBffMessage, BffToClientMessage>;

    const emitOutgoing = (message: BffToClientMessage) => {
      delivery.observeOutgoing(message);
      sentMessages.push(message);
    };

    delivery = new ReliableDelivery({
      emitOutgoing,
      createReceipt: (payload) =>
        createBffToClientMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(ClientToBffType.ClientToBffMessageReceived)(message),
      ping$,
    });

    delivery.pause();

    const outgoing = createAppBackMessage();
    delivery.observeOutgoing(outgoing);
    expect(sentMessages).toHaveLength(0);

    delivery.resume();
    expect(sentMessages).toHaveLength(1);
    expect(sentMessages[0]).toBe(outgoing);
  });

  it("resume не re-emit'ит уже подтверждённые сообщения", () => {
    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    const sentMessages: BffToClientMessage[] = [];
    let delivery!: ReliableDelivery<ClientToBffMessage, BffToClientMessage>;

    const emitOutgoing = (message: BffToClientMessage) => {
      delivery.observeOutgoing(message);
      sentMessages.push(message);
    };

    delivery = new ReliableDelivery({
      emitOutgoing,
      createReceipt: (payload) =>
        createBffToClientMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(ClientToBffType.ClientToBffMessageReceived)(message),
      ping$,
    });

    const outgoing = createAppBackMessage();
    emitOutgoing(outgoing);

    delivery.handleIncoming(
      createClientToBffMessageReceivedMessage({
        id: outgoing.id,
        attempt: outgoing.attempt,
      }),
    );

    sentMessages.length = 0;
    delivery.pause();
    delivery.resume();

    expect(sentMessages).toHaveLength(0);
  });

  it("destroy после pause очищает pending", () => {
    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    const sentMessages: BffToClientMessage[] = [];
    let delivery!: ReliableDelivery<ClientToBffMessage, BffToClientMessage>;

    const emitOutgoing = (message: BffToClientMessage) => {
      delivery.observeOutgoing(message);
      sentMessages.push(message);
    };

    delivery = new ReliableDelivery({
      emitOutgoing,
      createReceipt: (payload) =>
        createBffToClientMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(ClientToBffType.ClientToBffMessageReceived)(message),
      ping$,
    });

    delivery.pause();
    delivery.observeOutgoing(createAppBackMessage());
    delivery.destroy();
    delivery.resume();

    expect(sentMessages).toHaveLength(0);
  });

  it("отправляет подтверждение на каждый reliable-дубликат, но обрабатывает его один раз", () => {
    const ping$ = new BehaviorSubject<number | undefined>(undefined);
    const receipts: BffToClientMessage[] = [];

    const delivery = new ReliableDelivery<
      ClientToBffMessage,
      BffToClientMessage
    >({
      emitOutgoing: (message) => receipts.push(message),
      createReceipt: (payload) =>
        createBffToClientMessageReceivedMessage(payload),
      isReceiptMessage: (message) =>
        isType(ClientToBffType.ClientToBffMessageReceived)(message),
      ping$: ping$,
    });

    const incoming = createComponentLeaveMessage("entry-3");
    const duplicate = clientToBffMessageSchema.parse(incoming);

    expect(delivery.handleIncoming(incoming)).toBe(incoming);
    expect(delivery.handleIncoming(duplicate)).toBeUndefined();

    expect(receipts).toHaveLength(2);
    expect(receipts[0].type).toBe(BffToClientType.BffToClientMessageReceived);
    expect((receipts[0] as BffToClientMessageReceivedMessage).payload).toEqual({
      id: incoming.id,
      attempt: incoming.attempt,
    });
  });
});

describe("Client reliable delivery", () => {
  it("при disconnect reliable копится в pending и уходит после reconnect", () => {
    vi.useFakeTimers();

    const client = new Client();
    const transport: BffToClientMessage[] = [];

    client.attachTransport((message) => transport.push(message));

    const first = createAppBackMessage();
    client.outcomingMessage$.next(first);
    expect(transport).toHaveLength(1);

    client.detachTransport();
    client.disconnect$.next();

    const queued = createAppBackMessage();
    client.outcomingMessage$.next(queued);
    expect(transport).toHaveLength(1);

    vi.advanceTimersByTime(10_000);
    expect(transport).toHaveLength(1);

    transport.length = 0;
    client.attachTransport((message) => transport.push(message));
    client.reconnect$.next();

    expect(transport).toHaveLength(2);
    expect(transport).toContain(first);
    expect(transport).toContain(queued);
  });

  it("destroy очищает pending после disconnect", () => {
    const client = new Client();
    const transport: BffToClientMessage[] = [];

    client.attachTransport((message) => transport.push(message));
    client.outcomingMessage$.next(createAppBackMessage());

    client.detachTransport();
    client.disconnect$.next();
    client.outcomingMessage$.next(createAppBackMessage());

    client.destroy();

    transport.length = 0;
    client.attachTransport((message) => transport.push(message));
    client.reconnect$.next();

    expect(transport).toHaveLength(0);
  });

  it("на входящее reliable-сообщение отвечает подтверждением и не обрабатывает дубликат дважды", () => {
    const client = new Client();
    const receipts: BffToClientMessage[] = [];
    const handled: ClientToBffMessage[] = [];

    client.outcomingMessage$.subscribe((message) => receipts.push(message));
    client.incomingMessage$.subscribe((message) => handled.push(message));

    const incoming = createComponentLeaveMessage("entry-4");
    const payload = JSON.stringify(incoming);

    client.newMessage(payload);
    client.newMessage(payload);

    expect(handled).toHaveLength(1);
    expect(handled[0].type).toBe(ClientToBffType.ComponentLeave);
    expect(receipts).toHaveLength(2);
    expect(receipts[0].type).toBe(BffToClientType.BffToClientMessageReceived);
    expect((receipts[0] as BffToClientMessageReceivedMessage).payload).toEqual({
      id: incoming.id,
      attempt: incoming.attempt,
    });
  });

  it("waitForDelivery завершается после receipt исходящего reliable-сообщения", () => {
    const client = new Client();
    const outgoing = createAppBackMessage();
    let nextCalls = 0;
    let completed = false;

    client.waitForDelivery(outgoing).subscribe({
      next: () => {
        nextCalls += 1;
      },
      complete: () => {
        completed = true;
      },
    });
    client.outcomingMessage$.next(outgoing);

    expect(nextCalls).toBe(0);
    expect(completed).toBe(false);

    client.newMessage(
      JSON.stringify(
        createClientToBffMessageReceivedMessage({
          id: outgoing.id,
          attempt: outgoing.attempt,
        }),
      ),
    );

    expect(nextCalls).toBe(1);
    expect(completed).toBe(true);
    client.destroy();
  });

  it("waitForDelivery завершается при destroy клиента", () => {
    const client = new Client();
    const outgoing = createAppBackMessage();
    let nextCalls = 0;
    let completed = false;

    client.waitForDelivery(outgoing).subscribe({
      next: () => {
        nextCalls += 1;
      },
      complete: () => {
        completed = true;
      },
    });
    client.outcomingMessage$.next(outgoing);
    client.destroy();

    expect(nextCalls).toBe(1);
    expect(completed).toBe(true);
  });
});
