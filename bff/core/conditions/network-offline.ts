import { ConditionType } from "@matreshka/client-bff-protocol/enums/condition-type";
import { Condition } from "./condition";

/**
 * Условие: браузер считает, что сети нет (`navigator.onLine === false`).
 *
 * @internal Используйте {@link networkOffline} / {@link network.offline}.
 */
export class NetworkOffline extends Condition {
  constructor() {
    super(ConditionType.NetworkOffline);
  }
}

/** Функциональная форма {@link NetworkOffline}. */
export function networkOffline(): NetworkOffline {
  return new NetworkOffline();
}
