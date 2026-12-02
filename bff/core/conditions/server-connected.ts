import { ConditionType } from "@matreshka/client-bff-protocol/enums/condition-type";
import { Condition } from "./condition";

/**
 * Условие: транспорт к BFF открыт (WebSocket / EventSource `OPEN`).
 *
 * @internal Используйте {@link serverConnected} / {@link server.connected}.
 */
export class ServerConnected extends Condition {
  constructor() {
    super(ConditionType.ServerConnected);
  }
}

/** Функциональная форма {@link ServerConnected}. */
export function serverConnected(): ServerConnected {
  return new ServerConnected();
}
