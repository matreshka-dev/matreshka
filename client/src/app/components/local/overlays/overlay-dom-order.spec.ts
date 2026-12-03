import {
  OVERLAY_DEFAULT_PRIORITY,
  OverlayAnchor,
} from '@matreshka/client-bff-protocol/types/container-overlay';
import { describe, expect, it } from 'vitest';
import type { Overlay } from '../../server/server-component-config';
import {
  overlayPriority,
  overlayStackZIndex,
  PLATFORM_OVERLAY_Z_OFFSET,
  sortOverlaysForDom,
} from './overlay-dom-order';

function overlay(
  id: string,
  anchors: Overlay['anchors'],
  priority?: number,
): Overlay {
  return {
    id: `overlay-${id}`,
    anchors,
    component: { id, class: 'text' } as Overlay['component'],
    ...(priority !== undefined ? { priority } : {}),
  };
}

describe('overlayPriority', () => {
  it('без priority возвращает OVERLAY_DEFAULT_PRIORITY', () => {
    expect(
      overlayPriority(overlay('a', [OverlayAnchor.Top, OverlayAnchor.Start])),
    ).toBe(OVERLAY_DEFAULT_PRIORITY);
  });

  it('возвращает заданный priority', () => {
    expect(
      overlayPriority(
        overlay('a', [OverlayAnchor.Top, OverlayAnchor.Start], 1000),
      ),
    ).toBe(1000);
  });
});

describe('overlayStackZIndex', () => {
  it('для page возвращает priority без offset', () => {
    expect(
      overlayStackZIndex(
        overlay('a', [OverlayAnchor.Top, OverlayAnchor.Start], 1000),
        false,
      ),
    ).toBe(1000);
  });

  it('для platform прибавляет PLATFORM_OVERLAY_Z_OFFSET', () => {
    expect(
      overlayStackZIndex(
        overlay('a', [OverlayAnchor.Top, OverlayAnchor.Start]),
        true,
      ),
    ).toBe(OVERLAY_DEFAULT_PRIORITY + PLATFORM_OVERLAY_Z_OFFSET);
  });
});

describe('sortOverlaysForDom', () => {
  it('без priority сохраняет порядок по якорям: top до middle', () => {
    const middle = overlay('middle', [
      OverlayAnchor.Middle,
      OverlayAnchor.Center,
    ]);
    const top = overlay('top', [
      OverlayAnchor.Top,
      OverlayAnchor.Start,
      OverlayAnchor.End,
    ]);
    const sorted = sortOverlaysForDom([middle, top], 'before');
    expect(sorted.map((o) => o.component.id)).toEqual(['top', 'middle']);
  });

  it('одинаковые якоря: больший priority позже в DOM', () => {
    const low = overlay(
      'low',
      [OverlayAnchor.Top, OverlayAnchor.Start, OverlayAnchor.End],
      100,
    );
    const high = overlay(
      'high',
      [OverlayAnchor.Top, OverlayAnchor.Start, OverlayAnchor.End],
      900,
    );
    const sorted = sortOverlaysForDom([high, low], 'before');
    expect(sorted.map((o) => o.component.id)).toEqual(['low', 'high']);
  });

  it('priority перекрывает ранг якорей внутри bucket', () => {
    const top = overlay('top', [
      OverlayAnchor.Top,
      OverlayAnchor.Start,
      OverlayAnchor.End,
    ]);
    const middleLow = overlay(
      'middle',
      [OverlayAnchor.Middle, OverlayAnchor.Center],
      100,
    );
    // Без priority: top → middle. С priority 100 у middle — middle раньше top.
    const sorted = sortOverlaysForDom([top, middleLow], 'before');
    expect(sorted.map((o) => o.component.id)).toEqual(['middle', 'top']);
  });

  it('priority не переносит overlay в другой bucket', () => {
    const footer = overlay(
      'footer',
      [OverlayAnchor.Bottom, OverlayAnchor.Start, OverlayAnchor.End],
      100,
    );
    const header = overlay('header', [
      OverlayAnchor.Top,
      OverlayAnchor.Start,
      OverlayAnchor.End,
    ]);
    expect(sortOverlaysForDom([footer, header], 'before').map((o) => o.component.id)).toEqual([
      'header',
    ]);
    expect(sortOverlaysForDom([footer, header], 'after').map((o) => o.component.id)).toEqual([
      'footer',
    ]);
  });
});
