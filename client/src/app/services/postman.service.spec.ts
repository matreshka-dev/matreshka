import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PLATFORM } from '../platforms/base/platform';
import { WEB_SOCKET } from '../tokens/web-socket';
import { PostmanService } from './postman.service';

class FakeWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  static instances: FakeWebSocket[] = [];

  readonly CONNECTING = 0;
  readonly OPEN = 1;
  readonly CLOSING = 2;
  readonly CLOSED = 3;
  readyState = FakeWebSocket.CONNECTING;
  onopen: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  readonly url: string;

  constructor(url: string) {
    this.url = url;
    FakeWebSocket.instances.push(this);
  }

  send(): void {}

  close(code = 1000): void {
    this.readyState = FakeWebSocket.CLOSED;
    this.onclose?.({ code } as CloseEvent);
  }

  open(): void {
    this.readyState = FakeWebSocket.OPEN;
    this.onopen?.({} as Event);
  }

  remoteClose(code = 1006): void {
    this.readyState = FakeWebSocket.CLOSED;
    this.onclose?.({ code } as CloseEvent);
  }
}

describe('PostmanService connected$', () => {
  beforeEach(() => {
    FakeWebSocket.instances = [];
    TestBed.configureTestingModule({
      providers: [
        PostmanService,
        { provide: WEB_SOCKET, useValue: FakeWebSocket },
        {
          provide: PLATFORM,
          useValue: {
            applicationId: async () => 'test-app',
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('connected$ отражает connect/disconnect/detach транспорта', () => {
    const postman = TestBed.inject(PostmanService);
    expect(postman.connected()).toBe(false);

    TestBed.runInInjectionContext(() => {
      postman.attachSource({ type: 'ws', params: { url: 'ws://test' } });
    });

    expect(FakeWebSocket.instances.length).toBe(1);
    expect(postman.connected()).toBe(false);

    FakeWebSocket.instances[0]!.open();
    expect(postman.connected()).toBe(true);

    FakeWebSocket.instances[0]!.remoteClose();
    expect(postman.connected()).toBe(false);

    postman.detachSource();
    expect(postman.connected()).toBe(false);
  });
});
