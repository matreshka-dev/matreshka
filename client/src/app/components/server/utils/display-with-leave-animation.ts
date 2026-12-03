import type { ServerComponentInteraction } from '@matreshka/client-bff-protocol/types/server-component-interaction';
import {
  concat,
  distinctUntilChanged,
  from,
  map,
  Observable,
  of,
  switchMap,
} from 'rxjs';
import {
  cancelLoopingComponentAnimations,
  getActiveAnimationsTowardHidden,
  getActiveAnimationsTowardShown,
  reverseComponentAnimations,
  selectAnimationsToReverse,
  waitForAnimations,
} from './run-component-animations';

export type DisplayWithLeaveAnimationOptions = {
  /** DOM-корень для WAAPI; undefined — элемент ещё не в DOM. */
  getElement: () => HTMLElement | undefined;
  hasHideAnimation: () => boolean;
  /** Leave-анимация (hide), пока display$ держит true. */
  runHide: (element: HTMLElement) => Promise<unknown>;
  /** visible=true, но element ещё нет (например overlay host до @if). */
  onVisibleWithoutElement?: () => void;
  /** visible=true и element уже есть — сброс флагов перед повторным show. */
  onBecomeVisible?: () => void;
};

/** Есть ли у interactions.hide действие animate-component. */
export function hasAnimateComponentHide(
  interactions:
    | Partial<Record<string, ServerComponentInteraction[]>>
    | undefined,
): boolean {
  return (
    interactions?.['hide']?.some(
      (interaction) => interaction.class === 'animate-component',
    ) ?? false
  );
}

/**
 * display$ поверх conditions$: при hide ждёт leave-анимацию / reverse in-flight WAAPI.
 * Пока идёт leave, эмитит `true`, затем `false`.
 */
export function displayWithLeaveAnimation$(
  conditions$: Observable<boolean>,
  options: DisplayWithLeaveAnimationOptions,
): Observable<boolean> {
  return conditions$.pipe(
    distinctUntilChanged(),
    switchMap((visible) => {
      const element = options.getElement();
      if (!element) {
        if (visible) {
          options.onVisibleWithoutElement?.();
        }
        return of(visible);
      }
      return displayTransition(visible, element, options);
    }),
  );
}

function displayTransition(
  wantVisible: boolean,
  element: HTMLElement,
  options: DisplayWithLeaveAnimationOptions,
): Observable<boolean> {
  if (!wantVisible) {
    cancelLoopingComponentAnimations(element);
  }
  const toReverse = selectAnimationsToReverse(element, wantVisible);
  if (toReverse.length > 0) {
    return concat(
      of(true),
      from(reverseComponentAnimations(toReverse)).pipe(
        switchMap(() => finishAfterReversal(wantVisible, element)),
      ),
    );
  }
  return startDisplayTransition(wantVisible, element, options);
}

function finishAfterReversal(
  wantVisible: boolean,
  element: HTMLElement,
): Observable<boolean> {
  if (wantVisible) {
    const towardShown = getActiveAnimationsTowardShown(element);
    if (towardShown.length > 0) {
      return concat(
        of(true),
        from(waitForAnimations(towardShown)).pipe(map(() => true)),
      );
    }
    return of(true);
  }
  const towardHidden = getActiveAnimationsTowardHidden(element);
  if (towardHidden.length > 0) {
    return concat(
      of(true),
      from(waitForAnimations(towardHidden)).pipe(map(() => false)),
    );
  }
  return of(false);
}

function startDisplayTransition(
  wantVisible: boolean,
  element: HTMLElement,
  options: DisplayWithLeaveAnimationOptions,
): Observable<boolean> {
  if (wantVisible) {
    options.onBecomeVisible?.();
    return of(true);
  }
  if (!options.hasHideAnimation()) {
    return of(false);
  }
  const hideTowardHidden = getActiveAnimationsTowardHidden(element);
  if (hideTowardHidden.length > 0) {
    return concat(
      of(true),
      from(waitForAnimations(hideTowardHidden)).pipe(map(() => false)),
    );
  }
  return concat(
    of(true),
    from(options.runHide(element)).pipe(map(() => false)),
  );
}
