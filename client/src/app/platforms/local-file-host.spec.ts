import '@angular/compiler';

import { HttpEventType } from '@angular/common/http';
import { LocalFileDestroyMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/local-file-destroy-message';
import { LocalFileUploadAbortMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/local-file-upload-abort-message';
import { LocalFileUploadMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/local-file-upload-message';
import { ActionCompletedMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/action-completed-message';
import { LocalFileUploadProgressMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/local-file-upload-progress-message';
import { LocalFileUploadSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/local-file-upload-success-message';
import { Observable, Subject, Subscription } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ClientLocalFileHost } from './local-file-host';

describe('ClientLocalFileHost', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('register / destroy revoke object URL', () => {
    const outcomingMessage$ = new Subject();
    const next = vi.fn();
    outcomingMessage$.subscribe(next);
    const revoke = vi.fn();
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(),
      revokeObjectURL: revoke,
    });

    const host = new ClientLocalFileHost(
      { outcomingMessage$ } as never,
      { post: vi.fn() } as never,
    );
    host.register('file-1', new Blob(['x']), 'blob:file-1', 'a.txt');
    expect(host.get('file-1')?.name).toBe('a.txt');

    host.handle(
      new LocalFileDestroyMessage('platform-action-1', { fileId: 'file-1' }),
    );
    expect(revoke).toHaveBeenCalledWith('blob:file-1');
    expect(host.get('file-1')).toBeUndefined();
    expect(next.mock.calls[0][0]).toBeInstanceOf(ActionCompletedMessage);
  });

  it('upload sends progress and success, abort cancels request', () => {
    const outcomingMessage$ = new Subject();
    const next = vi.fn();
    outcomingMessage$.subscribe(next);

    const subscriptions: Subscription[] = [];
    let lastEvents$: Subject<unknown> | undefined;
    const post = vi.fn(() => {
      const events$ = new Subject<unknown>();
      lastEvents$ = events$;
      return new Observable((subscriber) => {
        const subscription = events$.subscribe(subscriber);
        subscriptions.push(subscription);
        return () => subscription.unsubscribe();
      });
    });

    const host = new ClientLocalFileHost(
      { outcomingMessage$ } as never,
      { post } as never,
    );
    host.register('file-1', new Blob(['x']), 'blob:file-1', 'a.txt');

    host.handle(
      new LocalFileUploadMessage('platform-action-upload', {
        fileId: 'file-1',
        url: '/upload',
        headers: { 'X-Test': '1' },
        fields: { ticket: 't' },
      }),
    );

    expect(post).toHaveBeenCalledWith(
      '/upload',
      expect.any(FormData),
      expect.objectContaining({
        headers: { 'X-Test': '1' },
        observe: 'events',
        reportUploadProgress: true,
        responseType: 'text',
      }),
    );

    lastEvents$!.next({
      type: HttpEventType.UploadProgress,
      loaded: 50,
      total: 100,
    });
    expect(next.mock.calls[0][0]).toBeInstanceOf(
      LocalFileUploadProgressMessage,
    );
    expect(
      (next.mock.calls[0][0] as LocalFileUploadProgressMessage).payload
        .progress,
    ).toBe(50);

    lastEvents$!.next({
      type: HttpEventType.Response,
      body: '{"id":1}',
      status: 200,
    });
    expect(next.mock.calls[1][0]).toBeInstanceOf(LocalFileUploadSuccessMessage);
    expect(
      (next.mock.calls[1][0] as LocalFileUploadSuccessMessage).payload.response,
    ).toEqual({ id: 1 });
    expect(next.mock.calls[2][0]).toBeInstanceOf(ActionCompletedMessage);

    host.handle(
      new LocalFileUploadMessage('platform-action-upload-2', {
        fileId: 'file-1',
        url: '/upload',
      }),
    );
    const abortSubscription = subscriptions[1];
    expect(abortSubscription.closed).toBe(false);
    host.handle(new LocalFileUploadAbortMessage('platform-action-upload-2'));
    expect(abortSubscription.closed).toBe(true);
  });
});
