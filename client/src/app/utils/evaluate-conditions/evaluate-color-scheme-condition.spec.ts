import { ConditionGroupOperator } from '@matreshka/client-bff-protocol/enums/condition-group-operator';
import { ConditionType } from '@matreshka/client-bff-protocol/enums/condition-type';
import { describe, expect, it } from 'vitest';
import { evaluateConditions } from './evaluate-conditions';
import { conditionsDependOnColorScheme } from './evaluate-color-scheme-condition';

describe('color scheme conditions via evaluateConditions', () => {
  it('ColorSchemeLight true при getColorScheme === light', () => {
    expect(
      evaluateConditions([{ type: ConditionType.ColorSchemeLight }], {
        getContextValue: () => undefined,
        getColorScheme: () => 'light',
      }),
    ).toBe(true);

    expect(
      evaluateConditions([{ type: ConditionType.ColorSchemeLight }], {
        getContextValue: () => undefined,
        getColorScheme: () => 'dark',
      }),
    ).toBe(false);
  });

  it('ColorSchemeDark true при getColorScheme === dark', () => {
    expect(
      evaluateConditions([{ type: ConditionType.ColorSchemeDark }], {
        getContextValue: () => undefined,
        getColorScheme: () => 'dark',
      }),
    ).toBe(true);

    expect(
      evaluateConditions([{ type: ConditionType.ColorSchemeDark }], {
        getContextValue: () => undefined,
        getColorScheme: () => 'light',
      }),
    ).toBe(false);
  });

  it('без getColorScheme ColorSchemeLight = true, ColorSchemeDark = false', () => {
    expect(
      evaluateConditions([{ type: ConditionType.ColorSchemeLight }], {
        getContextValue: () => undefined,
      }),
    ).toBe(true);

    expect(
      evaluateConditions([{ type: ConditionType.ColorSchemeDark }], {
        getContextValue: () => undefined,
      }),
    ).toBe(false);
  });
});

describe('conditionsDependOnColorScheme', () => {
  it('находит типы в плоском списке и в Group', () => {
    expect(
      conditionsDependOnColorScheme([{ type: ConditionType.ColorSchemeDark }]),
    ).toBe(true);
    expect(
      conditionsDependOnColorScheme([
        {
          type: ConditionType.Group,
          payload: {
            operator: ConditionGroupOperator.Or,
            conditions: [{ type: ConditionType.ColorSchemeLight }],
          },
        },
      ]),
    ).toBe(true);
    expect(
      conditionsDependOnColorScheme([
        { type: ConditionType.ServerConnected },
      ]),
    ).toBe(false);
  });
});
