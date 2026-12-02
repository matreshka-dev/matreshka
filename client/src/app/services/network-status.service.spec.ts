import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WINDOW } from '../tokens/window';
import { NetworkStatusService } from './network-status.service';

describe('NetworkStatusService', () => {
  let listeners: Record<string, EventListenerOrEventListenerObject[]>;
  let navigatorState: { onLine: boolean };
  let fakeWindow: {
    navigator: { onLine: boolean };
    addEventListener: ReturnType<typeof vi.fn>;
    removeEventListener: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    listeners = {};
    navigatorState = { onLine: true };
    fakeWindow = {
      get navigator() {
        return navigatorState;
      },
      addEventListener: vi.fn((type: string, listener: EventListener) => {
        (listeners[type] ??= []).push(listener);
      }),
      removeEventListener: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        NetworkStatusService,
        { provide: WINDOW, useValue: fakeWindow },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('читает начальный navigator.onLine и реагирует на online/offline', () => {
    const service = TestBed.inject(NetworkStatusService);
    expect(service.online()).toBe(true);
    expect(fakeWindow.addEventListener).toHaveBeenCalledWith(
      'online',
      expect.any(Function),
    );
    expect(fakeWindow.addEventListener).toHaveBeenCalledWith(
      'offline',
      expect.any(Function),
    );

    for (const listener of listeners['offline'] ?? []) {
      if (typeof listener === 'function') {
        listener(new Event('offline'));
      }
    }
    expect(service.online()).toBe(false);
    expect(service.online$.value).toBe(false);

    for (const listener of listeners['online'] ?? []) {
      if (typeof listener === 'function') {
        listener(new Event('online'));
      }
    }
    expect(service.online()).toBe(true);
  });

  it('без WINDOW считает online=true', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [NetworkStatusService, { provide: WINDOW, useValue: null }],
    });
    const service = TestBed.inject(NetworkStatusService);
    expect(service.online()).toBe(true);
  });
});
