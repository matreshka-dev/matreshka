import { ConditionType } from "@matreshka/client-bff-protocol/enums/condition-type";
import { Condition } from "./condition";

/**
 * Условие: эффективная цветовая схема клиента — dark.
 *
 * @internal Используйте {@link colorSchemeDark} / {@link colorScheme.dark}.
 */
export class ColorSchemeDark extends Condition {
  constructor() {
    super(ConditionType.ColorSchemeDark);
  }
}

/** Функциональная форма {@link ColorSchemeDark}. */
export function colorSchemeDark(): ColorSchemeDark {
  return new ColorSchemeDark();
}
