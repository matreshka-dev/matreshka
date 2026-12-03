import { ConditionType } from "@matreshka/client-bff-protocol/enums/condition-type";
import { Condition } from "./condition";

/**
 * Условие: эффективная цветовая схема клиента — light.
 *
 * @internal Используйте {@link colorSchemeLight} / {@link colorScheme.light}.
 */
export class ColorSchemeLight extends Condition {
  constructor() {
    super(ConditionType.ColorSchemeLight);
  }
}

/** Функциональная форма {@link ColorSchemeLight}. */
export function colorSchemeLight(): ColorSchemeLight {
  return new ColorSchemeLight();
}
