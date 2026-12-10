import { describe, expect, it, vi } from 'vitest';
import { getEffectiveColorScheme } from './get-effective-color-scheme';

describe('getEffectiveColorScheme', () => {
  it('берёт forced data-color-scheme', () => {
    const documentRef = {
      documentElement: {
        getAttribute: (name: string) =>
          name === 'data-color-scheme' ? 'dark' : null,
      },
      defaultView: null,
    } as unknown as Document;

    expect(getEffectiveColorScheme(documentRef)).toBe('dark');
  });

  it('при system опирается на matchMedia', () => {
    const matchMedia = vi.fn((query: string) => ({
      matches: query.includes('dark'),
    })) as unknown as (query: string) => MediaQueryList;

    const documentRef = {
      documentElement: {
        getAttribute: () => null,
      },
      defaultView: null,
    } as unknown as Document;

    expect(getEffectiveColorScheme(documentRef, matchMedia)).toBe('dark');
    expect(
      getEffectiveColorScheme(
        documentRef,
        () => ({ matches: false }) as MediaQueryList,
      ),
    ).toBe('light');
  });
});
