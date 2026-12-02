import { ConditionType } from "@matreshka/client-bff-protocol/enums/condition-type";
import { Condition } from "./condition";

/**
 * Условие: браузер считает, что есть сеть (`navigator.onLine === true`).
 *
 * @internal Используйте {@link networkOnline} / {@link network.online}.
 */
export class NetworkOnline extends Condition {
  constructor() {
    super(ConditionType.NetworkOnline);
  }
}

/** Функциональная форма {@link NetworkOnline}. */
export function networkOnline(): NetworkOnline {
  return new NetworkOnline();
}
