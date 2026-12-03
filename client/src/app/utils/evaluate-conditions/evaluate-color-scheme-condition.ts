import { ConditionType } from '@matreshka/client-bff-protocol/enums/condition-type';
import type { Condition } from '@matreshka/client-bff-protocol/types/condition';
import type { EffectiveColorScheme } from '../get-effective-color-scheme';

export function evaluateColorSchemeCondition(
  condition: Condition,
  getColorScheme?: () => EffectiveColorScheme,
): boolean {
  const scheme = getColorScheme?.() ?? 'light';
  switch (condition.type) {
    case ConditionType.ColorSchemeLight:
      return scheme === 'light';
    case ConditionType.ColorSchemeDark:
      return scheme === 'dark';
    default:
      return false;
  }
}

const COLOR_SCHEME_CONDITION_TYPES = new Set<ConditionType>([
  ConditionType.ColorSchemeLight,
  ConditionType.ColorSchemeDark,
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

/** Дерево conditions зависит от эффективной цветовой схемы. */
export function conditionsDependOnColorScheme(
  conditions: readonly Condition[],
): boolean {
  return conditionTreeHasType(conditions, COLOR_SCHEME_CONDITION_TYPES);
}
