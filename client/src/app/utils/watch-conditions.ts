import type { Condition } from '@matreshka/client-bff-protocol/types/condition';
import { collectConditionPayloadRefs } from '@matreshka/shared/utils/serialized-operand';
import {
  distinctUntilChanged,
  filter,
  map,
  merge,
  Observable,
  of,
  takeUntil,
} from 'rxjs';
import {
  contextChangeAffectsRef,
  type ContextChangePayload,
} from './collect-context-ref-dependencies';
import { conditionsDependOnColorScheme } from './evaluate-conditions/evaluate-color-scheme-condition';
import {
  conditionsDependOnNetwork,
  conditionsDependOnServer,
} from './evaluate-conditions/evaluate-connection-condition';
import type { EffectiveColorScheme } from './get-effective-color-scheme';

export type WatchConditionsFreezeOptions = {
  configId: string;
  isFrozen: (configId: string) => boolean;
  unfreezeConfig$: Observable<string>;
};

export type WatchConditionsOptions = {
  conditions: Condition[] | undefined;
  conditionsMet: (conditions: Condition[]) => boolean;
  /** ContextHub.change$ или совместимый поток смен контекста. */
  contextChange$: Observable<ContextChangePayload>;
  replacePlaceholders: (key: string) => string;
  connected$: Observable<boolean>;
  online$: Observable<boolean>;
  colorScheme$: Observable<EffectiveColorScheme>;
  untilStop$: Observable<unknown>;
  /**
   * forEach: не пересчитывать visibility по context, пока config frozen;
   * unfreeze — отдельный trigger.
   */
  freeze?: WatchConditionsFreezeOptions;
};

type ConditionsTrigger =
  | 'initial'
  | 'context'
  | 'connection'
  | 'colorScheme'
  | 'unfreeze';

/**
 * Observable видимости по conditions: context / server / network / color scheme
 * (+ optional freeze). Без conditions — `of(true)`.
 */
export function watchConditions$(
  options: WatchConditionsOptions,
): Observable<boolean> {
  const conditions = options.conditions;
  if (!conditions?.length) {
    return of(true);
  }

  const evaluate = (): boolean => options.conditionsMet(conditions);
  const untilStop$ = options.untilStop$;

  const contextValues$ = options.contextChange$.pipe(
    takeUntil(untilStop$),
    filter((payload) =>
      conditions.some((condition) => {
        if (!('payload' in condition) || !condition.payload) {
          return false;
        }
        const refs = collectConditionPayloadRefs(condition.payload);
        return refs.some((ref) =>
          contextChangeAffectsRef(payload, ref, (key) =>
            options.replacePlaceholders(key),
          ),
        );
      }),
    ),
  );

  const connectionTriggers$: Observable<'connection'>[] = [];
  if (conditionsDependOnServer(conditions)) {
    connectionTriggers$.push(
      options.connected$.pipe(
        takeUntil(untilStop$),
        distinctUntilChanged(),
        map(() => 'connection' as const),
      ),
    );
  }
  if (conditionsDependOnNetwork(conditions)) {
    connectionTriggers$.push(
      options.online$.pipe(
        takeUntil(untilStop$),
        distinctUntilChanged(),
        map(() => 'connection' as const),
      ),
    );
  }

  const colorSchemeTriggers$: Observable<'colorScheme'>[] = [];
  if (conditionsDependOnColorScheme(conditions)) {
    colorSchemeTriggers$.push(
      options.colorScheme$.pipe(
        takeUntil(untilStop$),
        distinctUntilChanged(),
        map(() => 'colorScheme' as const),
      ),
    );
  }

  const freeze = options.freeze;
  const sources$: Observable<ConditionsTrigger>[] = [
    of('initial' as const),
    contextValues$.pipe(map(() => 'context' as const)),
    ...connectionTriggers$,
    ...colorSchemeTriggers$,
  ];
  if (freeze) {
    sources$.push(
      freeze.unfreezeConfig$.pipe(
        filter((id) => id === freeze.configId),
        map(() => 'unfreeze' as const),
      ),
    );
  }

  let lastMet = evaluate();

  return merge(...sources$).pipe(
    map((source) => {
      if (freeze && source === 'context' && freeze.isFrozen(freeze.configId)) {
        return lastMet;
      }
      lastMet = evaluate();
      return lastMet;
    }),
    distinctUntilChanged(),
  );
}
