import { ConditionGroupOperator } from '@matreshka/client-bff-protocol/enums/condition-group-operator';
import { ConditionType } from '@matreshka/client-bff-protocol/enums/condition-type';
import { describe, expect, it } from 'vitest';
import { evaluateConditions } from './evaluate-conditions';
import {
  conditionsDependOnNetwork,
  conditionsDependOnServer,
} from './evaluate-connection-condition';

describe('server/network conditions via evaluateConditions', () => {
  it('ServerConnected true только при getServerConnected === true', () => {
    expect(
      evaluateConditions([{ type: ConditionType.ServerConnected }], {
        getContextValue: () => undefined,
        getServerConnected: () => true,
      }),
    ).toBe(true);

    expect(
      evaluateConditions([{ type: ConditionType.ServerConnected }], {
        getContextValue: () => undefined,
        getServerConnected: () => false,
      }),
    ).toBe(false);
  });

  it('без getServerConnected ServerConnected = false, ServerDisconnected = true', () => {
    expect(
      evaluateConditions([{ type: ConditionType.ServerConnected }], {
        getContextValue: () => undefined,
      }),
    ).toBe(false);

    expect(
      evaluateConditions([{ type: ConditionType.ServerDisconnected }], {
        getContextValue: () => undefined,
      }),
    ).toBe(true);
  });

  it('NetworkOnline по умолчанию true, NetworkOffline — false', () => {
    expect(
      evaluateConditions([{ type: ConditionType.NetworkOnline }], {
        getContextValue: () => undefined,
      }),
    ).toBe(true);

    expect(
      evaluateConditions([{ type: ConditionType.NetworkOffline }], {
        getContextValue: () => undefined,
      }),
    ).toBe(false);
  });

  it('NetworkOffline true при getNetworkOnline === false', () => {
    expect(
      evaluateConditions([{ type: ConditionType.NetworkOffline }], {
        getContextValue: () => undefined,
        getNetworkOnline: () => false,
      }),
    ).toBe(true);

    expect(
      evaluateConditions([{ type: ConditionType.NetworkOnline }], {
        getContextValue: () => undefined,
        getNetworkOnline: () => false,
      }),
    ).toBe(false);
  });
});

describe('conditionsDependOnServer / conditionsDependOnNetwork', () => {
  it('находит типы в плоском списке и в Group', () => {
    expect(
      conditionsDependOnServer([{ type: ConditionType.ServerDisconnected }]),
    ).toBe(true);
    expect(
      conditionsDependOnNetwork([{ type: ConditionType.NetworkOffline }]),
    ).toBe(true);
    expect(
      conditionsDependOnServer([
        {
          type: ConditionType.Group,
          payload: {
            operator: ConditionGroupOperator.Or,
            conditions: [{ type: ConditionType.ServerConnected }],
          },
        },
      ]),
    ).toBe(true);
    expect(
      conditionsDependOnNetwork([{ type: ConditionType.ServerConnected }]),
    ).toBe(false);
  });
});
