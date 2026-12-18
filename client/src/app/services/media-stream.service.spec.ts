import { MediaKind } from '@matreshka/client-bff-protocol/enums/media-kind';
import { createPlatformGetUserMediaMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-get-user-media-message';
import { createPlatformMediaStreamStopMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/platform-media-stream-stop-message';
import { type ClientToBffMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-message';
import { ClientToBffType } from '@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type';
import { type ErrorMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/error-message';
import { type PlatformMediaStreamSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/platform-media-stream-success-message';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MediaStreamService } from './media-stream.service';

describe('MediaStreamService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('getUserMedia stores stream and posts success', async () => {
    const track = {
      kind: 'audio',
      label: 'Mic',
      stop: vi.fn(),
      getSettings: () => ({ deviceId: 'dev-1' }),
    };
    const stream = {
      getTracks: () => [track],
      getVideoTracks: () => [],
      getAudioTracks: () => [track],
    };
    const getUserMedia = vi.fn(async () => stream);
    vi.stubGlobal('navigator', {
      mediaDevices: { getUserMedia },
    });

    const outcomingMessage$ = new Subject<ClientToBffMessage>();
    const next = vi.fn<(message: ClientToBffMessage) => void>();
    outcomingMessage$.subscribe(next);
    const host = new MediaStreamService({
      outcomingMessage$,
    } as never);

    host.handle(
      createPlatformGetUserMediaMessage('platform-action-1', {
        streamId: 'media-stream-1',
        constraints: { audio: true },
      }),
    );

    await vi.waitFor(() => expect(next).toHaveBeenCalled());
    expect(getUserMedia).toHaveBeenCalledWith({ audio: true });
    expect(host.getStream('media-stream-1')).toBe(stream);
    const success = next.mock.calls[0][0] as PlatformMediaStreamSuccessMessage;
    expect(success.type).toBe(ClientToBffType.PlatformMediaStreamSuccess);
    expect(success.payload).toEqual({
      streamId: 'media-stream-1',
      tracks: [
        {
          kind: MediaKind.Audio,
          label: 'Mic',
          settings: { deviceId: 'dev-1' },
        },
      ],
    });
  });

  it('stop ends tracks and acks', async () => {
    const track = {
      kind: 'audio',
      label: '',
      stop: vi.fn(),
      getSettings: () => ({}),
    };
    const stream = {
      getTracks: () => [track],
      getVideoTracks: () => [],
      getAudioTracks: () => [track],
    };
    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: vi.fn(async () => stream),
      },
    });

    const outcomingMessage$ = new Subject<ClientToBffMessage>();
    const next = vi.fn<(message: ClientToBffMessage) => void>();
    outcomingMessage$.subscribe(next);
    const host = new MediaStreamService({
      outcomingMessage$,
    } as never);

    host.handle(
      createPlatformGetUserMediaMessage('platform-action-1', {
        streamId: 'media-stream-1',
        constraints: { audio: true },
      }),
    );
    await vi.waitFor(() =>
      expect(host.getStream('media-stream-1')).toBeTruthy(),
    );
    next.mockClear();

    host.handle(
      createPlatformMediaStreamStopMessage('platform-action-2', {
        streamId: 'media-stream-1',
      }),
    );
    await vi.waitFor(() => expect(next).toHaveBeenCalled());
    expect(track.stop).toHaveBeenCalled();
    expect(host.getStream('media-stream-1')).toBeUndefined();
    expect(next.mock.calls[0][0].type).toBe(ClientToBffType.ActionCompleted);
  });

  it('getUserMedia posts ErrorMessage on failure', async () => {
    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: vi.fn(async () => {
          throw new Error('denied');
        }),
      },
    });

    const outcomingMessage$ = new Subject<ClientToBffMessage>();
    const next = vi.fn<(message: ClientToBffMessage) => void>();
    outcomingMessage$.subscribe(next);
    const host = new MediaStreamService({
      outcomingMessage$,
    } as never);

    host.handle(
      createPlatformGetUserMediaMessage('platform-action-1', {
        streamId: 'media-stream-1',
        constraints: { audio: true },
      }),
    );

    await vi.waitFor(() => expect(next).toHaveBeenCalled());
    expect(next.mock.calls[0][0].type).toBe(ClientToBffType.Error);
    expect((next.mock.calls[0][0] as ErrorMessage).payload.message).toBe(
      'denied',
    );
  });
});
