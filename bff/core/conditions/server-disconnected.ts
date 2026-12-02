import { ConditionType } from "@matreshka/client-bff-protocol/enums/condition-type";
import { Condition } from "./condition";

/**
 * Условие: транспорт к BFF не открыт.
 *
 * @internal Используйте {@link serverDisconnected} / {@link server.disconnected}.
 */
export class ServerDisconnected extends Condition {
  constructor() {
    super(ConditionType.ServerDisconnected);
  }
}

/** Функциональная форма {@link ServerDisconnected}. */
export function serverDisconnected(): ServerDisconnected {
  return new ServerDisconnected();
}
