import { MediaKind } from '@matreshka/client-bff-protocol/enums/media-kind';
import { type AnyBffToClientMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-message';
import type { MediaElementConfig } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-create-message';
import { type MediaCreateMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-create-message';
import { type MediaDestroyMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-destroy-message';
import { type MediaExitPictureInPictureMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-exit-picture-in-picture-message';
import { type MediaLoadMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-load-message';
import { type MediaPauseMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-pause-message';
import { type MediaPlayMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-play-message';
import { type MediaRequestPictureInPictureMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-request-picture-in-picture-message';
import { type MediaSeekMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-seek-message';
import { type MediaSetLoopMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-loop-message';
import { type MediaSetMutedMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-muted-message';
import { type MediaSetPlaybackRateMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-playback-rate-message';
import { type MediaSetPreloadMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-preload-message';
import { type MediaSetSrcMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-src-message';
import { type MediaSetVolumeMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-volume-message';
import { type MediaEndedEventMessage, type MediaEnterPictureInPictureEventMessage, type MediaErrorEventMessage, type MediaLeavePictureInPictureEventMessage, type MediaLoadedMetadataEventMessage, type MediaPauseEventMessage as MediaPauseEvent, type MediaPlayEventMessage, type MediaPlayingEventMessage, type MediaRateChangeEventMessage, type MediaSeekedEventMessage, type MediaSeekingEventMessage, type MediaTimeUpdateEventMessage, type MediaVolumeChangeEventMessage, type MediaWaitingEventMessage, createMediaEndedEventMessage, createMediaEnterPictureInPictureEventMessage, createMediaErrorEventMessage, createMediaLeavePictureInPictureEventMessage, createMediaLoadedMetadataEventMessage, createMediaPauseEventMessage, createMediaPlayEventMessage, createMediaPlayingEventMessage, createMediaRateChangeEventMessage, createMediaSeekedEventMessage, createMediaSeekingEventMessage, createMediaTimeUpdateEventMessage, createMediaVolumeChangeEventMessage, createMediaWaitingEventMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/media-event-messages';
import type { Condition } from '@matreshka/client-bff-protocol/types/condition';
import type { ServerComponentInteraction } from '@matreshka/client-bff-protocol/types/server-component-interaction';
import { parseContextPath } from '@matreshka/shared/utils/parse-context-path';
import { firstValueFrom, take } from 'rxjs';
import { executeLocalInteraction } from '../components/server/utils/execute-local-interaction';
import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import {
  runComponentAnimations,
  type ComponentAnimationPayload,
} from '../components/server/utils/run-component-animations';
import {
  completeTargetedAction,
  failTargetedAction,
} from '../utils/targeted-action';
import { ComponentHubService } from './component-hub.service';
import { ContextHubService } from './context-hub.service';
import { PopupService } from './popup.service';
import { PostmanService } from './postman.service';

const TIMEUPDATE_INTERVAL_MS = 250;

type MediaSession = {
  element: HTMLMediaElement;
  kind: MediaKind;
  interactions: Record<string, ServerComponentInteraction[]>;
  ready: Promise<void>;
  abort: AbortController;
  lastTimeUpdateSent: number;
};

/**
 * Реестр `HTMLMediaElement`, которые не вставлены в документ.
 * Видеокомпонент позже сможет забрать элемент по `mediaId`.
 */
export class MediaService {
  private readonly sessions = new Map<string, MediaSession>();

  constructor(
    private readonly postman: PostmanService,
    private readonly contextHub: ContextHubService,
    private readonly componentHub: ComponentHubService,
    private readonly popupService: PopupService,
  ) {}

  handle(message: AnyBffToClientMessage): boolean {
    if (isType(BffToClientType.MediaCreate)(message)) {
      void this.create(message);
      return true;
    }
    if (isType(BffToClientType.MediaPlay)(message)) {
      void this.run(message, (session) => session.element.play());
      return true;
    }
    if (isType(BffToClientType.MediaPause)(message)) {
      void this.run(message, (session) => session.element.pause());
      return true;
    }
    if (isType(BffToClientType.MediaLoad)(message)) {
      void this.run(message, (session) => session.element.load());
      return true;
    }
    if (isType(BffToClientType.MediaSeek)(message)) {
      void this.run(message, (session) => {
        session.element.currentTime = message.payload.time;
      });
      return true;
    }
    if (isType(BffToClientType.MediaSetSrc)(message)) {
      void this.run(message, (session) => {
        session.element.src = message.payload.src;
      });
      return true;
    }
    if (isType(BffToClientType.MediaSetVolume)(message)) {
      void this.run(message, (session) => {
        session.element.volume = message.payload.volume;
      });
      return true;
    }
    if (isType(BffToClientType.MediaSetMuted)(message)) {
      void this.run(message, (session) => {
        session.element.muted = message.payload.muted;
      });
      return true;
    }
    if (isType(BffToClientType.MediaSetPlaybackRate)(message)) {
      void this.run(message, (session) => {
        session.element.playbackRate = message.payload.playbackRate;
      });
      return true;
    }
    if (isType(BffToClientType.MediaSetLoop)(message)) {
      void this.run(message, (session) => {
        session.element.loop = message.payload.loop;
      });
      return true;
    }
    if (isType(BffToClientType.MediaSetPreload)(message)) {
      void this.run(message, (session) => {
        session.element.preload = message.payload.preload;
      });
      return true;
    }
    if (isType(BffToClientType.MediaRequestPictureInPicture)(message)) {
      void this.run(message, (session) =>
        this.requestPictureInPicture(session),
      );
      return true;
    }
    if (isType(BffToClientType.MediaExitPictureInPicture)(message)) {
      void this.run(message, (session) => this.exitPictureInPicture(session));
      return true;
    }
    if (isType(BffToClientType.MediaDestroy)(message)) {
      void this.run(
        message,
        (session) => session.element.pause(),
        () => this.destroySession(message.payload.mediaId),
      );
      return true;
    }
    return false;
  }

  private async create(message: MediaCreateMessage): Promise<void> {
    const { mediaId, kind, config, interactions } = message.payload;
    try {
      if (this.sessions.has(mediaId)) {
        throw new Error(`Media ${mediaId} already exists`);
      }
      const element = this.createElement(kind);
      this.applyConfig(element, config);
      const session: MediaSession = {
        element,
        kind,
        interactions,
        ready: this.whenContextsReady(interactions),
        abort: new AbortController(),
        lastTimeUpdateSent: 0,
      };
      this.sessions.set(mediaId, session);
      this.listen(mediaId, session);
      if (config.autoplay) {
        await element.play();
      }
      completeTargetedAction(this.postman, message.target);
    } catch (error) {
      this.destroySession(mediaId);
      failTargetedAction(this.postman, message.target, error);
    }
  }

  private createElement(kind: MediaKind): HTMLMediaElement {
    if (kind === MediaKind.Audio) {
      return new Audio();
    }
    return document.createElement('video');
  }

  private applyConfig(
    element: HTMLMediaElement,
    config: MediaElementConfig,
  ): void {
    if (config.src !== undefined) {
      element.src = config.src;
    }
    if (config.volume !== undefined) {
      element.volume = config.volume;
    }
    if (config.muted !== undefined) {
      element.muted = config.muted;
    }
    if (config.loop !== undefined) {
      element.loop = config.loop;
    }
    if (config.playbackRate !== undefined) {
      element.playbackRate = config.playbackRate;
    }
    if (config.preload !== undefined) {
      element.preload = config.preload;
    }
    if (config.crossOrigin !== undefined) {
      element.crossOrigin = config.crossOrigin;
    }
  }

  private listen(mediaId: string, session: MediaSession): void {
    for (const event of Object.keys(session.interactions)) {
      session.element.addEventListener(
        event,
        () => {
          void session.ready.then(() => this.onDomEvent(mediaId, event));
        },
        { signal: session.abort.signal },
      );
    }
  }

  private onDomEvent(mediaId: string, event: string): void {
    const session = this.sessions.get(mediaId);
    if (!session) {
      return;
    }
    const interactions = session.interactions[event] ?? [];
    const handlers: number[] = [];
    const animateByTarget = new Map<string, ComponentAnimationPayload[]>();

    interactions.forEach((interaction, index) => {
      if (!this.conditionsMet(interaction)) {
        return;
      }
      if (interaction.class === 'server-interaction') {
        handlers.push(index);
        return;
      }
      executeLocalInteraction(
        interaction,
        {
          contextHub: this.contextHub,
          componentHub: this.componentHub,
          popupService: this.popupService,
        },
        animateByTarget,
      );
    });

    if (animateByTarget.size > 0) {
      for (const [targetId, payloads] of animateByTarget) {
        for (const target of this.componentHub.getInstancesByComponentId(
          targetId,
        )) {
          void runComponentAnimations(target.renderRoot(), payloads);
        }
      }
    }

    if (handlers.length === 0) {
      return;
    }
    if (event === 'timeupdate') {
      const now = Date.now();
      if (now - session.lastTimeUpdateSent < TIMEUPDATE_INTERVAL_MS) {
        return;
      }
      session.lastTimeUpdateSent = now;
    }
    const outgoing = mediaEventMessage(
      mediaId,
      event,
      session.element,
      handlers,
    );
    if (!outgoing) {
      return;
    }
    this.postman.outcomingMessage$.next(outgoing);
  }

  private async run(
    message: { target: string; payload: { mediaId: string } },
    action: (session: MediaSession) => void | Promise<void>,
    afterSuccess?: () => void,
  ): Promise<void> {
    const session = this.sessions.get(message.payload.mediaId);
    try {
      if (!session) {
        throw new Error(`Media ${message.payload.mediaId} not found`);
      }
      await action(session);
      afterSuccess?.();
      completeTargetedAction(this.postman, message.target);
    } catch (error) {
      failTargetedAction(this.postman, message.target, error);
    }
  }

  private async requestPictureInPicture(session: MediaSession): Promise<void> {
    if (!(session.element instanceof HTMLVideoElement)) {
      throw new Error('Picture in picture доступен только для видео');
    }
    await session.element.requestPictureInPicture();
  }

  private async exitPictureInPicture(session: MediaSession): Promise<void> {
    if (!(session.element instanceof HTMLVideoElement)) {
      throw new Error('Picture in picture доступен только для видео');
    }
    if (document.pictureInPictureElement === session.element) {
      await document.exitPictureInPicture();
    }
  }

  private destroySession(mediaId: string): void {
    const session = this.sessions.get(mediaId);
    if (!session) {
      return;
    }
    session.abort.abort();
    session.element.pause();
    session.element.removeAttribute('src');
    session.element.load();
    this.sessions.delete(mediaId);
  }

  private whenContextsReady(
    interactions: Record<string, ServerComponentInteraction[]>,
  ): Promise<void> {
    const ids = contextIds(interactions);
    if (ids.size === 0) {
      return Promise.resolve();
    }
    return Promise.all(
      [...ids].map((id) =>
        firstValueFrom(this.contextHub.init$(id).pipe(take(1))),
      ),
    ).then(() => undefined);
  }

  private conditionsMet(interaction: ServerComponentInteraction): boolean {
    if (!interaction.conditions || interaction.conditions.length === 0) {
      return true;
    }
    return this.componentHub.conditionsMet(interaction.conditions);
  }
}

function mediaEventMessage(
  mediaId: string,
  event: string,
  element: HTMLMediaElement,
  handlers: number[],
) {
  const progress = {
    currentTime: element.currentTime,
    duration: Number.isFinite(element.duration) ? element.duration : 0,
    handlers,
  };
  switch (event) {
    case 'play':
      return createMediaPlayEventMessage(mediaId, progress);
    case 'pause':
      return createMediaPauseEventMessage(mediaId, progress);
    case 'playing':
      return createMediaPlayingEventMessage(mediaId, progress);
    case 'waiting':
      return createMediaWaitingEventMessage(mediaId, progress);
    case 'ended':
      return createMediaEndedEventMessage(mediaId, progress);
    case 'loadedmetadata':
      return createMediaLoadedMetadataEventMessage(mediaId, progress);
    case 'seeking':
      return createMediaSeekingEventMessage(mediaId, progress);
    case 'seeked':
      return createMediaSeekedEventMessage(mediaId, progress);
    case 'timeupdate':
      return createMediaTimeUpdateEventMessage(mediaId, progress);
    case 'volumechange':
      return createMediaVolumeChangeEventMessage(mediaId, {
        volume: element.volume,
        muted: element.muted,
        handlers,
      });
    case 'ratechange':
      return createMediaRateChangeEventMessage(mediaId, {
        playbackRate: element.playbackRate,
        handlers,
      });
    case 'error':
      return createMediaErrorEventMessage(mediaId, {
        message: element.error?.message ?? 'media error',
        handlers,
      });
    case 'enterpictureinpicture':
      return createMediaEnterPictureInPictureEventMessage(mediaId, { handlers });
    case 'leavepictureinpicture':
      return createMediaLeavePictureInPictureEventMessage(mediaId, { handlers });
    default:
      return undefined;
  }
}

function contextIds(
  interactions: Record<string, ServerComponentInteraction[]>,
): Set<string> {
  const ids = new Set<string>();
  for (const list of Object.values(interactions)) {
    for (const interaction of list) {
      collectPayloadContextIds(interaction.payload, ids);
      for (const condition of interaction.conditions ?? []) {
        collectConditionContextIds(condition, ids);
      }
    }
  }
  return ids;
}

function collectPayloadContextIds(payload: object, ids: Set<string>): void {
  const record = payload as { context?: unknown; ref?: unknown };
  if (typeof record.context === 'string') {
    ids.add(record.context);
  }
  if (typeof record.ref === 'string') {
    ids.add(parseContextPath(record.ref).contextId);
  }
}

function collectConditionContextIds(
  condition: Condition,
  ids: Set<string>,
): void {
  if (!('payload' in condition) || condition.payload === undefined) {
    return;
  }
  const payload = condition.payload as {
    ref?: unknown;
    conditions?: Condition[];
  };
  if (typeof payload.ref === 'string') {
    ids.add(parseContextPath(payload.ref).contextId);
  }
  if (Array.isArray(payload.conditions)) {
    for (const child of payload.conditions) {
      collectConditionContextIds(child, ids);
    }
  }
}
