import { createHandshakeMessage as createBffHandshakeMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/app/handshake-message";
import { createHandshakeMessage as createClientHandshakeMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/app/handshake-message";

/** Сериализует client handshake так же, как это делает клиент. */
export function serializeClientHandshake(applicationId: string): string {
  return JSON.stringify(createClientHandshakeMessage({ applicationId }));
}

/** Сериализует BFF handshake с минимально валидным payload для тестов. */
export function serializeBffHandshake(token: string): string {
  return JSON.stringify(
    createBffHandshakeMessage({
      serverInstanceId: "srv",
      token,
      clientDestroyTimeoutMs: 900_000,
      settings: {
        appName: "Test",
        fonts: {},
        colors: { registry: {}, default: {} },
      },
    }),
  );
}
