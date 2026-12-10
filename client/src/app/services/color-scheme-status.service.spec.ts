import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ColorSchemeStatusService } from './color-scheme-status.service';

describe('ColorSchemeStatusService', () => {
  let mediaListeners: Array<() => void>;
  let prefersDark: boolean;
  let dataColorScheme: string | null;
  let fakeDocument: Document;

  beforeEach(() => {
    mediaListeners = [];
    prefersDark = false;
    dataColorScheme = null;
    fakeDocument = {
      documentElement: {
        getAttribute: (name: string) =>
          name === 'data-color-scheme' ? dataColorScheme : null,
      },
      defaultView: {
        matchMedia: (query: string) => ({
          matches: query.includes('dark') ? prefersDark : false,
          addEventListener: (_type: string, listener: () => void) => {
            mediaListeners.push(listener);
          },
          removeEventListener: vi.fn(),
        }),
      },
    } as unknown as Document;

    TestBed.configureTestingModule({
      providers: [
        ColorSchemeStatusService,
        { provide: DOCUMENT, useValue: fakeDocument },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('читает начальную схему и обновляет по refresh / media change', () => {
    const service = TestBed.inject(ColorSchemeStatusService);
    expect(service.scheme()).toBe('light');

    dataColorScheme = 'dark';
    service.refresh();
    expect(service.scheme()).toBe('dark');
    expect(service.scheme$.value).toBe('dark');

    dataColorScheme = null;
    prefersDark = true;
    for (const listener of mediaListeners) {
      listener();
    }
    expect(service.scheme()).toBe('dark');
  });
});
