import { AnimationDirection } from '@matreshka/client-bff-protocol/enums/animation-direction';
import { AnimationIterations } from '@matreshka/client-bff-protocol/enums/animation-iterations';
import { ComponentAnimationEffect } from '@matreshka/client-bff-protocol/enums/component-animation-effect';
import { TimingFunction } from '@matreshka/client-bff-protocol/enums/timing-function';
import type {
  ComponentAnimationEffects,
  DimensionalKeyframeStops,
} from '@matreshka/client-bff-protocol/types/component-animation';
import type { DimensionalValue } from '@matreshka/client-bff-protocol/types/dimensional-value';

export type ComponentAnimationPayload = {
  /** Базовый id компонента или instance id — см. AnimateComponentConfig.componentId на BFF. */
  componentId?: string;
  duration: number;
  timingFunction?: TimingFunction;
  effects: ComponentAnimationEffects;
  delay?: number;
  iterations?: number | AnimationIterations;
  direction?: AnimationDirection;
};

/** BFF onShow / onHide → animate-component; нужен, чтобы отличать направление in-flight анимации. */
export type ComponentAnimationPurpose = 'show' | 'hide';

export type RunComponentAnimationsOptions = {
  pseudoElement?: string;
};

type AnimationWithMeta = Animation & {
  __componentAnimationPurpose?: ComponentAnimationPurpose;
  __componentAnimationLooping?: boolean;
};

/**
 * WAAPI не даёт надёжно прочитать playbackDirection в нашей версии DOM-типов.
 * Ведём флаг сами: каждый reverse() инвертирует «сейчас идём к shown или hidden».
 */
const animationReversed = new WeakMap<Animation, boolean>();

function isInfiniteIterations(
  iterations: number | AnimationIterations | undefined,
): boolean {
  return iterations === AnimationIterations.Infinite;
}

function resolveWaapiIterations(
  iterations: number | AnimationIterations | undefined,
): number | undefined {
  if (iterations === undefined) {
    return undefined;
  }
  if (iterations === AnimationIterations.Infinite) {
    return Infinity;
  }
  return typeof iterations === 'number' ? iterations : undefined;
}

/** Помечает анимации, созданные runComponentAnimations (не чужие getAnimations()). */
export function markComponentAnimations(
  animations: Animation[],
  purpose: ComponentAnimationPurpose,
): void {
  for (const animation of animations) {
    (animation as AnimationWithMeta).__componentAnimationPurpose = purpose;
    animationReversed.set(animation, false);
  }
}

export function getComponentAnimationPurpose(
  animation: Animation,
): ComponentAnimationPurpose | undefined {
  return (animation as AnimationWithMeta).__componentAnimationPurpose;
}

/** Помечает бесконечные (looping) анимации — вне reverse/leave-оркестрации. */
export function markLoopingComponentAnimations(animations: Animation[]): void {
  for (const animation of animations) {
    (animation as AnimationWithMeta).__componentAnimationLooping = true;
  }
}

export function isLoopingComponentAnimation(animation: Animation): boolean {
  return (animation as AnimationWithMeta).__componentAnimationLooping === true;
}

/** jsdom не реализует Web Animations API. */
function readElementAnimations(element: HTMLElement): Animation[] {
  if (typeof element.getAnimations !== 'function') {
    return [];
  }
  return element.getAnimations();
}

/** Активные looping-анимации Matreshka на элементе. */
export function getActiveLoopingComponentAnimations(
  element: HTMLElement,
): Animation[] {
  return readElementAnimations(element).filter((animation) => {
    if (!isLoopingComponentAnimation(animation)) {
      return false;
    }
    return animation.playState === 'running';
  });
}

/** Останавливает бесконечные анимации перед hide/leave. */
export function cancelLoopingComponentAnimations(element: HTMLElement): void {
  for (const animation of getActiveLoopingComponentAnimations(element)) {
    animation.cancel();
  }
}

/** In-flight show/hide на элементе; finished с fill:forwards сюда не попадают. */
export function getActiveComponentAnimations(
  element: HTMLElement,
): Animation[] {
  return readElementAnimations(element).filter((animation) => {
    if (!getComponentAnimationPurpose(animation)) {
      return false;
    }
    return animation.playState === 'running';
  });
}

function isAnimationReversed(animation: Animation): boolean {
  return animationReversed.get(animation) ?? false;
}

/**
 * Эффективное направление с учётом purpose и числа reverse():
 * show вперёд и hide назад → toward shown; show назад и hide вперёд → toward hidden.
 */
export function isAnimationTowardShown(
  animation: Animation,
  purpose: ComponentAnimationPurpose,
): boolean {
  const reversed = isAnimationReversed(animation);
  return purpose === 'hide' ? reversed : !reversed;
}

/**
 * При смене conditions/display во время анимации — что развернуть через reverse().
 * Например, hide ещё идёт, а элемент снова должен быть visible → reverse hide.
 */
export function selectAnimationsToReverse(
  element: HTMLElement,
  wantVisible: boolean,
): Animation[] {
  return getActiveComponentAnimations(element).filter((animation) => {
    const purpose = getComponentAnimationPurpose(animation);
    if (!purpose) {
      return false;
    }
    return isAnimationTowardShown(animation, purpose) !== wantVisible;
  });
}

/** После reverse() или при обычном hide — ждём завершения, не запуская дублирующий onHide. */
export function getActiveAnimationsTowardHidden(
  element: HTMLElement,
): Animation[] {
  return getActiveComponentAnimations(element).filter((animation) => {
    const purpose = getComponentAnimationPurpose(animation);
    if (!purpose) {
      return false;
    }
    return !isAnimationTowardShown(animation, purpose);
  });
}

/** In-flight анимации, которые уже ведут к shown (в т.ч. reverse hide). */
export function getActiveAnimationsTowardShown(
  element: HTMLElement,
): Animation[] {
  return getActiveComponentAnimations(element).filter((animation) => {
    const purpose = getComponentAnimationPurpose(animation);
    if (!purpose) {
      return false;
    }
    return isAnimationTowardShown(animation, purpose);
  });
}

/** finished может reject при cancel — для цепочек display$ это не ошибка. */
export function waitForAnimations(
  animations: readonly Animation[],
): Promise<void> {
  if (animations.length === 0) {
    return Promise.resolve();
  }
  return Promise.all(
    animations.map((animation) => animation.finished.catch(() => undefined)),
  ).then(() => undefined);
}

/**
 * Разворот in-flight WAAPI; повторный вызов снова меняет направление.
 * RxJS-unsubscribe не отменяет element.animate — reverse() синхронизирует UI с conditions.
 */
export function reverseComponentAnimations(
  animations: readonly Animation[],
): Promise<void> {
  if (animations.length === 0) {
    return Promise.resolve();
  }
  for (const animation of animations) {
    animation.reverse();
    animationReversed.set(animation, !isAnimationReversed(animation));
  }
  return Promise.all(
    animations.map((animation) => animation.finished.catch(() => undefined)),
  ).then(() => undefined);
}

function formatDimensional(v: number | DimensionalValue): string {
  if (typeof v === 'number') {
    return `${v}px`;
  }
  return `${v.value}${v.unit}`;
}

function buildTransformAtOffset(
  translateX: DimensionalKeyframeStops | undefined,
  translateY: DimensionalKeyframeStops | undefined,
  rotate: Partial<Record<number, number>> | undefined,
  pct: number,
): string | undefined {
  const hasX = translateX && Object.keys(translateX).length > 0;
  const hasY = translateY && Object.keys(translateY).length > 0;
  const hasRotate = rotate && Object.keys(rotate).length > 0;
  if (!hasX && !hasY && !hasRotate) {
    return undefined;
  }
  const parts: string[] = [];
  if (hasX) {
    const xv = translateX[pct];
    parts.push(
      xv !== undefined
        ? `translateX(${formatDimensional(xv)})`
        : 'translateX(0px)',
    );
  }
  if (hasY) {
    const yv = translateY[pct];
    parts.push(
      yv !== undefined
        ? `translateY(${formatDimensional(yv)})`
        : 'translateY(0px)',
    );
  }
  if (hasRotate) {
    const rv = rotate[pct];
    parts.push(rv !== undefined ? `rotate(${rv}deg)` : 'rotate(0deg)');
  }
  return parts.join(' ');
}

function buildKeyframesForPayload(
  payload: ComponentAnimationPayload,
): Keyframe[] {
  const opacity = payload.effects[ComponentAnimationEffect.Opacity];
  const blur = payload.effects[ComponentAnimationEffect.Blur];
  const backdropBlur = payload.effects[ComponentAnimationEffect.BackdropBlur];
  const translateX = payload.effects[ComponentAnimationEffect.TranslateX];
  const translateY = payload.effects[ComponentAnimationEffect.TranslateY];
  const rotate = payload.effects[ComponentAnimationEffect.Rotate];

  const merged = new Map<number, Keyframe>();

  const mergeAtPercent = (pct: number, props: Partial<Keyframe>) => {
    const offset = pct / 100;
    const prev: Keyframe = merged.get(offset) ?? { offset };
    Object.assign(prev, props);
    merged.set(offset, prev);
  };

  if (opacity) {
    for (const [pctStr, v] of Object.entries(opacity)) {
      if (v !== undefined) {
        mergeAtPercent(Number(pctStr), { opacity: v });
      }
    }
  }

  if (blur) {
    for (const [pctStr, v] of Object.entries(blur)) {
      if (v !== undefined) {
        mergeAtPercent(Number(pctStr), {
          filter: `blur(${formatDimensional(v)})`,
        });
      }
    }
  }

  if (backdropBlur) {
    for (const [pctStr, v] of Object.entries(backdropBlur)) {
      if (v !== undefined) {
        mergeAtPercent(Number(pctStr), {
          backdropFilter: `blur(${formatDimensional(v)})`,
        });
      }
    }
  }

  const transformPctSet = new Set<number>();
  for (const k of Object.keys(translateX ?? {})) {
    transformPctSet.add(Number(k));
  }
  for (const k of Object.keys(translateY ?? {})) {
    transformPctSet.add(Number(k));
  }
  for (const k of Object.keys(rotate ?? {})) {
    transformPctSet.add(Number(k));
  }
  const sortedTransform = [...transformPctSet].sort((a, b) => a - b);
  for (const pct of sortedTransform) {
    const transform = buildTransformAtOffset(
      translateX,
      translateY,
      rotate,
      pct,
    );
    if (transform !== undefined) {
      mergeAtPercent(pct, { transform });
    }
  }

  return [...merged.entries()].sort(([a], [b]) => a - b).map(([, kf]) => kf);
}

/**
 * Запускает одну или несколько анимаций через Web Animations API (element.animate).
 * Несколько payload дают несколько параллельных Animation на одном элементе.
 * Бесконечные (`AnimationIterations.Infinite`) не ждут `finished` и не участвуют в reverse/leave.
 * @returns Promise, который резолвится после завершения всех конечных анимаций.
 */
export function runComponentAnimations(
  element: HTMLElement,
  payloads: readonly ComponentAnimationPayload[],
  purpose?: ComponentAnimationPurpose,
  options?: RunComponentAnimationsOptions,
): Promise<Animation[]> {
  if (purpose === 'hide') {
    cancelLoopingComponentAnimations(element);
  }

  const animations: Animation[] = [];
  const awaitable: Animation[] = [];

  for (const payload of payloads) {
    const keyframes = buildKeyframesForPayload(payload);
    if (keyframes.length === 0) {
      continue;
    }

    const infinite = isInfiniteIterations(payload.iterations);
    if (infinite && purpose === 'hide') {
      console.warn(
        '[matreshka] AnimationIterations.Infinite on hide/leave is ignored for orchestration; prefer finite leave animations.',
      );
    }

    const timing =
      payload.timingFunction !== undefined
        ? payload.timingFunction
        : TimingFunction.Ease;

    const animationOptions: KeyframeAnimationOptions = {
      duration: payload.duration,
      delay: payload.delay ?? 0,
      easing: timing,
      fill: 'forwards',
    };
    const waapiIterations = resolveWaapiIterations(payload.iterations);
    if (waapiIterations !== undefined) {
      animationOptions.iterations = waapiIterations;
    }
    if (payload.direction !== undefined) {
      animationOptions.direction = payload.direction;
    }
    if (options?.pseudoElement) {
      animationOptions.pseudoElement = options.pseudoElement;
    }

    const anim = element.animate(keyframes, animationOptions);
    animations.push(anim);

    if (infinite) {
      markLoopingComponentAnimations([anim]);
    } else {
      awaitable.push(anim);
      if (purpose) {
        markComponentAnimations([anim], purpose);
      }
    }
  }

  if (animations.length === 0) {
    return Promise.resolve([]);
  }

  if (awaitable.length === 0) {
    return Promise.resolve(animations);
  }

  return Promise.all(awaitable.map((animation) => animation.finished)).then(
    () => animations,
  );
}
