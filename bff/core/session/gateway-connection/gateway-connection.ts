import {
  BffToGatewayType,
  GatewayToBffType,
  type BffMessage,
  type SessionOpenMessage,
} from "@matreshka/gateway-bff-protocol";
import { parseGatewayToBffMessage } from "@matreshka/gateway-bff-protocol/schemas";
import { Subject, type Subscription } from "rxjs";
import WebSocket from "ws";
import type { ClientSettingsResolver, Matreshka } from "../../app/matreshka";
import { version as bffVersion } from "../../version";
import { Client } from "../client";

export type ConnectGatewayInput = {
  url: string;
  token: string;
  resolveClientSettings: ClientSettingsResolver;
};

/** WebSocket-подключение BFF к gateway. */
export class GatewayConnection {
  private readonly socket: WebSocket;
  private readonly sessions = new Map<string, Client>();
  private readonly subscriptions: Subscription[] = [];
  private readonly resolveClientSettings: ClientSettingsResolver;
  private closed = false;

  readonly connected$ = new Subject<void>();
  readonly disconnected$ = new Subject<void>();
  readonly error$ = new Subject<unknown>();

  constructor(
    private readonly matreshka: Matreshka,
    input: ConnectGatewayInput,
  ) {
    this.resolveClientSettings = input.resolveClientSettings;

    this.socket = new WebSocket(
      buildGatewayWebSocketUrl(input.url, input.token),
    );
    this.bindSocketEvents();
  }

  disconnect(): void {
    if (this.closed) {
      return;
    }

    this.closed = true;
    this.socket.close();
  }

  private bindSocketEvents(): void {
    this.socket.on("open", () => {
      // Ждём ConnectedMessage от gateway.
    });

    this.socket.on("message", (data: WebSocket.RawData) => {
      try {
        this.handleGatewayMessage(rawDataToString(data));
      } catch (error) {
        this.error$.next(error);
      }
    });

    this.socket.on("error", (error) => {
      this.error$.next(error);
    });

    this.socket.on("close", () => {
      this.closeAllSessions();
      this.unsubscribeAll();
      this.disconnected$.next();
      this.disconnected$.complete();
      this.connected$.complete();
      this.error$.complete();
    });
  }

  private handleGatewayMessage(raw: string): void {
    const unsafeMessage: unknown = JSON.parse(raw);
    const message = parseGatewayToBffMessage(unsafeMessage);

    switch (message.type) {
      case GatewayToBffType.Connected:
        this.connected$.next();
        return;
      case GatewayToBffType.Error:
        this.error$.next(new Error(message.payload.message));
        this.disconnect();
        return;
      case GatewayToBffType.SessionOpen:
        this.openSession(message);
        return;
      case GatewayToBffType.ClientMessage:
        this.sessions
          .get(message.payload.sessionId)
          ?.newMessage(message.payload.message);
        return;
      case GatewayToBffType.SessionClose:
        this.closeSession(message.payload.sessionId);
        return;
    }
  }

  private openSession(message: SessionOpenMessage): void {
    const { sessionId, reconnectToken } = message.payload;
    const params = new URLSearchParams();

    if (reconnectToken) {
      params.set("token", reconnectToken);
    }

    const client = this.matreshka.getClient(params);
    const errorSubscription = client.error$.subscribe((error) => {
      this.error$.next(error);
    });

    client.attachTransport((outgoing) => {
      this.sendToGateway({
        type: BffToGatewayType.BffMessage,
        payload: { sessionId, message: JSON.stringify(outgoing) },
      });
    });

    this.sessions.set(sessionId, client);
    this.subscriptions.push(errorSubscription);
    this.matreshka.initClient(client, params, this.resolveClientSettings);
  }

  private closeSession(sessionId: string): void {
    const client = this.sessions.get(sessionId);
    if (!client) {
      return;
    }

    client.detachTransport();
    this.matreshka.clientDisconnect$.next(client);
    this.sessions.delete(sessionId);
  }

  private closeAllSessions(): void {
    for (const sessionId of [...this.sessions.keys()]) {
      this.closeSession(sessionId);
    }
  }

  private sendToGateway(message: BffMessage): void {
    if (this.socket.readyState !== WebSocket.OPEN) {
      return;
    }

    this.socket.send(JSON.stringify(message));
  }

  private unsubscribeAll(): void {
    for (const subscription of this.subscriptions) {
      subscription.unsubscribe();
    }
    this.subscriptions.length = 0;
  }
}

export function buildGatewayWebSocketUrl(
  serverUrl: string,
  token: string,
): string {
  const url = new URL(serverUrl);

  if (url.pathname === "/" || url.pathname === "") {
    url.pathname = "/bff";
  }

  url.searchParams.set("token", token);
  url.searchParams.set("version", bffVersion);

  return url.toString();
}

function rawDataToString(data: WebSocket.RawData): string {
  if (Array.isArray(data)) {
    return Buffer.concat(data).toString();
  }
  if (data instanceof ArrayBuffer) {
    return Buffer.from(data).toString();
  }
  return data.toString();
}
