import { ClientToBffType } from '@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type';
import { MediaKind } from '@matreshka/client-bff-protocol/enums/media-kind';
import { type RecordingCreateMessage, createRecordingCreateMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-create-message';
import { type RecordingStartMessage, createRecordingStartMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-start-message';
import { type RecordingStopMessage, createRecordingStopMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-stop-message';
import { type ActionCompletedMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/action-completed-message';
import { type RecordingStopSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/recording-stop-success-message';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LocalFileService } from './local-file.service';
import type { MediaStreamService } from './media-stream.service';
import { RecordingService } from './recording.service';

describe('RecordingService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('create requires existing streams, start/stop yield blob url', async () => {
    const track = {
      kind: 'audio',
      stop: vi.fn(),
    };
    const mediaStream = {
      getTracks: () => [track],
      getVideoTracks: () => [],
      getAudioTracks: () => [track],
    };
    const streamService = {
      getStream: vi.fn((id: string) =>
        id === 'media-stream-1' ? mediaStream : undefined,
      ),
    } as unknown as MediaStreamService;

    const listeners = new Map<string, EventListener>();
    const recorder = {
      state: 'inactive' as string,
      mimeType: 'audio/webm',
      ondataavailable: null as ((event: { data: Blob }) => void) | null,
      onerror: null as (() => void) | null,
      start: vi.fn(function (this: typeof recorder) {
        this.state = 'recording';
      }),
      stop: vi.fn(function (this: typeof recorder) {
        this.state = 'inactive';
        this.ondataavailable?.({
          data: new Blob(['x'], { type: 'audio/webm' }),
        });
        listeners.get('stop')?.(new Event('stop'));
      }),
      pause: vi.fn(),
      resume: vi.fn(),
      addEventListener: vi.fn((type: string, listener: EventListener) => {
        listeners.set(type, listener);
      }),
      removeEventListener: vi.fn((type: string) => {
        listeners.delete(type);
      }),
    };

    class FakeMediaRecorder {
      static isTypeSupported(): boolean {
        return true;
      }
      constructor() {
        return recorder;
      }
    }
    vi.stubGlobal('MediaRecorder', FakeMediaRecorder);
    vi.stubGlobal(
      'MediaStream',
      class {
        constructor(public tracks: unknown[]) {}
        getTracks() {
          return this.tracks;
        }
        getVideoTracks() {
          return [];
        }
        getAudioTracks() {
          return this.tracks;
        }
      },
    );
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:recording'),
      revokeObjectURL: vi.fn(),
    });

    const outcomingMessage$ = new Subject();
    const next = vi.fn();
    outcomingMessage$.subscribe(next);

    const register = vi.fn();
    const localFileService = {
      register,
    } as unknown as LocalFileService;

    const host = new RecordingService(
      { outcomingMessage$ } as never,
      streamService,
      localFileService,
      { init$: () => new Subject() } as never,
      {
        getInstancesByComponentId: () => [],
        conditionsMet: () => true,
      } as never,
      {} as never,
    );

    host.handle(
      createRecordingCreateMessage('platform-action-1', {
        recordingId: 'recording-1',
        streamIds: ['media-stream-1'],
        interactions: {},
      }),
    );
    await vi.waitFor(() => expect(next).toHaveBeenCalled());
    expect(next.mock.calls[0][0].type).toBe(ClientToBffType.ActionCompleted);
    next.mockClear();

    host.handle(
      createRecordingStartMessage('platform-action-2', {
        recordingId: 'recording-1',
      }),
    );
    await vi.waitFor(() => expect(next).toHaveBeenCalled());
    expect(recorder.start).toHaveBeenCalled();
    expect(next.mock.calls[0][0].type).toBe(ClientToBffType.ActionCompleted);
    next.mockClear();

    host.handle(
      createRecordingStopMessage('platform-action-3', {
        recordingId: 'recording-1',
      }),
    );
    await vi.waitFor(() => expect(next).toHaveBeenCalled());
    expect(next.mock.calls[0][0].type).toBe(ClientToBffType.RecordingStopSuccess);
    const success = next.mock.calls[0][0] as RecordingStopSuccessMessage;
    expect(success.payload.url).toBe('blob:recording');
    expect(success.payload.kind).toBe(MediaKind.Audio);
    expect(success.payload.size).toBeGreaterThan(0);
    expect(register).toHaveBeenCalledWith(
      success.payload.id,
      expect.any(Blob),
      'blob:recording',
      success.payload.name,
    );
  });
});
