import { ConditionType } from '@matreshka/client-bff-protocol/enums/condition-type';
import type { Condition } from '@matreshka/client-bff-protocol/types/condition';

export function evaluateConnectionCondition(
  condition: Condition,
  getServerConnected?: () => boolean,
  getNetworkOnline?: () => boolean,
): boolean {
  switch (condition.type) {
    case ConditionType.ServerConnected:
      return (getServerConnected?.() ?? false) === true;
    case ConditionType.ServerDisconnected:
      return (getServerConnected?.() ?? false) === false;
    case ConditionType.NetworkOnline:
      return (getNetworkOnline?.() ?? true) === true;
    case ConditionType.NetworkOffline:
      return (getNetworkOnline?.() ?? true) === false;
    default:
      return false;
  }
}

const SERVER_CONDITION_TYPES = new Set<ConditionType>([
  ConditionType.ServerConnected,
  ConditionType.ServerDisconnected,
]);

const NETWORK_CONDITION_TYPES = new Set<ConditionType>([
  ConditionType.NetworkOnline,
  ConditionType.NetworkOffline,
]);

function conditionTreeHasType(
  conditions: readonly Condition[],
  types: ReadonlySet<ConditionType>,
): boolean {
  for (const condition of conditions) {
    if (types.has(condition.type)) {
      return true;
    }
    if (condition.type === ConditionType.Group) {
      if (conditionTreeHasType(condition.payload.conditions, types)) {
        return true;
      }
    }
  }
  return false;
}

/** Дерево conditions зависит от статуса транспорта к BFF. */
export function conditionsDependOnServer(
  conditions: readonly Condition[],
): boolean {
  return conditionTreeHasType(conditions, SERVER_CONDITION_TYPES);
}

/** Дерево conditions зависит от Navigator.onLine. */
export function conditionsDependOnNetwork(
  conditions: readonly Condition[],
): boolean {
  return conditionTreeHasType(conditions, NETWORK_CONDITION_TYPES);
}
