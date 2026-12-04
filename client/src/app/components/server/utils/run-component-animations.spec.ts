import { AnimationDirection } from '@matreshka/client-bff-protocol/enums/animation-direction';
import { AnimationIterations } from '@matreshka/client-bff-protocol/enums/animation-iterations';
import { ComponentAnimationEffect } from '@matreshka/client-bff-protocol/enums/component-animation-effect';
import { describe, expect, it, vi } from 'vitest';
import {
  cancelLoopingComponentAnimations,
  getActiveAnimationsTowardHidden,
  getComponentAnimationPurpose,
  isAnimationTowardShown,
  isLoopingComponentAnimation,
  markComponentAnimations,
  markLoopingComponentAnimations,
  reverseComponentAnimations,
  runComponentAnimations,
  selectAnimationsToReverse,
} from './run-component-animations';

function mockElement(animations: Animation[]): HTMLElement {
  return {
    getAnimations: () => animations,
  } as unknown as HTMLElement;
}

function runningAnimation(): Animation {
  return {
    playState: 'running',
    finished: Promise.resolve(),
    reverse: () => undefined,
    cancel: () => undefined,
  } as unknown as Animation;
}

describe('component animation reverse', () => {
  it('помечает purpose у анимаций', () => {
    const animation = runningAnimation();
    markComponentAnimations([animation], 'hide');
    expect(getComponentAnimationPurpose(animation)).toBe('hide');
  });

  it('разворачивает hide, если нужен показ', () => {
    const animation = runningAnimation();
    markComponentAnimations([animation], 'hide');
    const element = mockElement([animation]);

    expect(selectAnimationsToReverse(element, true)).toEqual([animation]);
    expect(selectAnimationsToReverse(element, false)).toEqual([]);
  });

  it('разворачивает show, если нужно скрытие', () => {
    const animation = runningAnimation();
    markComponentAnimations([animation], 'show');
    const element = mockElement([animation]);

    expect(selectAnimationsToReverse(element, false)).toEqual([animation]);
    expect(selectAnimationsToReverse(element, true)).toEqual([]);
  });

  it('reverseComponentAnimations меняет направление hide', async () => {
    const animation = runningAnimation();
    markComponentAnimations([animation], 'hide');

    expect(isAnimationTowardShown(animation, 'hide')).toBe(false);
    await reverseComponentAnimations([animation]);
    expect(isAnimationTowardShown(animation, 'hide')).toBe(true);
  });

  it('getActiveAnimationsTowardHidden находит reverse show', async () => {
    const animation = runningAnimation();
    markComponentAnimations([animation], 'show');
    await reverseComponentAnimations([animation]);
    const element = mockElement([animation]);

    expect(getActiveAnimationsTowardHidden(element)).toEqual([animation]);
  });
});

describe('runComponentAnimations', () => {
  it('передаёт pseudoElement из options', async () => {
    const animate = vi.fn(() => ({
      finished: Promise.resolve(),
    }));
    const element = { animate } as unknown as HTMLElement;

    await runComponentAnimations(
      element,
      [
        {
          duration: 200,
          effects: {
            [ComponentAnimationEffect.Opacity]: {
              0: 0,
              100: 1,
            },
          },
        },
      ],
      'show',
      { pseudoElement: '::backdrop' },
    );

    expect(animate).toHaveBeenCalledWith(
      [
        { offset: 0, opacity: 0 },
        { offset: 1, opacity: 1 },
      ],
      expect.objectContaining({
        duration: 200,
        fill: 'forwards',
        pseudoElement: '::backdrop',
      }),
    );
  });

  it('мапит BackdropBlur в backdropFilter', async () => {
    const animate = vi.fn(() => ({
      finished: Promise.resolve(),
    }));
    const element = { animate } as unknown as HTMLElement;

    await runComponentAnimations(element, [
      {
        duration: 300,
        effects: {
          [ComponentAnimationEffect.BackdropBlur]: {
            0: 0,
            100: 16,
          },
        },
      },
    ]);

    expect(animate).toHaveBeenCalledWith(
      [
        { offset: 0, backdropFilter: 'blur(0px)' },
        { offset: 1, backdropFilter: 'blur(16px)' },
      ],
      expect.objectContaining({ duration: 300, fill: 'forwards' }),
    );
  });

  it('мапит Rotate в transform rotate(...deg)', async () => {
    const animate = vi.fn(() => ({
      finished: Promise.resolve(),
    }));
    const element = { animate } as unknown as HTMLElement;

    await runComponentAnimations(element, [
      {
        duration: 800,
        effects: {
          [ComponentAnimationEffect.Rotate]: {
            0: 0,
            100: 360,
          },
        },
      },
    ]);

    expect(animate).toHaveBeenCalledWith(
      [
        { offset: 0, transform: 'rotate(0deg)' },
        { offset: 1, transform: 'rotate(360deg)' },
      ],
      expect.objectContaining({ duration: 800, fill: 'forwards' }),
    );
  });

  it('совмещает Translate и Rotate в одном transform', async () => {
    const animate = vi.fn(() => ({
      finished: Promise.resolve(),
    }));
    const element = { animate } as unknown as HTMLElement;

    await runComponentAnimations(element, [
      {
        duration: 200,
        effects: {
          [ComponentAnimationEffect.TranslateX]: {
            0: 0,
            100: 8,
          },
          [ComponentAnimationEffect.Rotate]: {
            0: 0,
            100: 90,
          },
        },
      },
    ]);

    expect(animate).toHaveBeenCalledWith(
      [
        { offset: 0, transform: 'translateX(0px) rotate(0deg)' },
        { offset: 1, transform: 'translateX(8px) rotate(90deg)' },
      ],
      expect.objectContaining({ duration: 200, fill: 'forwards' }),
    );
  });

  it('пробрасывает iterations и direction в WAAPI', async () => {
    const animate = vi.fn(() => ({
      finished: Promise.resolve(),
    }));
    const element = { animate } as unknown as HTMLElement;

    await runComponentAnimations(element, [
      {
        duration: 400,
        iterations: 3,
        direction: AnimationDirection.Alternate,
        effects: {
          [ComponentAnimationEffect.Opacity]: {
            0: 0.5,
            100: 1,
          },
        },
      },
    ]);

    expect(animate).toHaveBeenCalledWith(
      [
        { offset: 0, opacity: 0.5 },
        { offset: 1, opacity: 1 },
      ],
      expect.objectContaining({
        duration: 400,
        iterations: 3,
        direction: AnimationDirection.Alternate,
        fill: 'forwards',
      }),
    );
  });

  it('Infinite не ждёт finished и помечает looping', async () => {
    let finishedAccessed = false;
    const anim = {
      get finished() {
        finishedAccessed = true;
        return new Promise(() => undefined);
      },
    };
    const animate = vi.fn(() => anim);
    const element = { animate } as unknown as HTMLElement;

    const result = await runComponentAnimations(
      element,
      [
        {
          duration: 900,
          iterations: AnimationIterations.Infinite,
          direction: AnimationDirection.Alternate,
          effects: {
            [ComponentAnimationEffect.Opacity]: {
              0: 0.4,
              100: 1,
            },
          },
        },
      ],
      'show',
    );

    expect(animate).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({
        iterations: Infinity,
        direction: AnimationDirection.Alternate,
      }),
    );
    expect(finishedAccessed).toBe(false);
    expect(isLoopingComponentAnimation(result[0])).toBe(true);
    expect(getComponentAnimationPurpose(result[0])).toBeUndefined();
  });

  it('cancelLoopingComponentAnimations отменяет только looping', () => {
    const looping = runningAnimation();
    const hide = runningAnimation();
    markLoopingComponentAnimations([looping]);
    markComponentAnimations([hide], 'hide');
    const cancelSpy = vi.spyOn(looping, 'cancel');
    const hideCancelSpy = vi.spyOn(hide, 'cancel');
    const element = mockElement([looping, hide]);

    cancelLoopingComponentAnimations(element);

    expect(cancelSpy).toHaveBeenCalledOnce();
    expect(hideCancelSpy).not.toHaveBeenCalled();
  });

  it('при purpose hide отменяет looping до старта', async () => {
    const looping = runningAnimation();
    markLoopingComponentAnimations([looping]);
    const cancelSpy = vi.spyOn(looping, 'cancel');
    const animate = vi.fn(() => ({
      finished: Promise.resolve(),
    }));
    const element = {
      animate,
      getAnimations: () => [looping],
    } as unknown as HTMLElement;

    await runComponentAnimations(
      element,
      [
        {
          duration: 200,
          effects: {
            [ComponentAnimationEffect.Opacity]: {
              0: 1,
              100: 0,
            },
          },
        },
      ],
      'hide',
    );

    expect(cancelSpy).toHaveBeenCalledOnce();
  });
});
