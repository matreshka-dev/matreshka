import { MediaCrossOrigin } from "@matreshka/client-bff-protocol/enums/media-cross-origin";
import { MediaKind } from "@matreshka/client-bff-protocol/enums/media-kind";
import { MediaPreload } from "@matreshka/client-bff-protocol/enums/media-preload";
import { type AnyBffToClientMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-message";
import type { MediaElementConfig } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-create-message";
import { createMediaCreateMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-create-message";
import { createMediaDestroyMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-destroy-message";
import { createMediaExitPictureInPictureMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-exit-picture-in-picture-message";
import { createMediaLoadMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-load-message";
import { createMediaPauseMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-pause-message";
import { createMediaPlayMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-play-message";
import { createMediaRequestPictureInPictureMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-request-picture-in-picture-message";
import { createMediaSeekMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-seek-message";
import { createMediaSetLoopMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-loop-message";
import { createMediaSetMutedMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-muted-message";
import { createMediaSetPlaybackRateMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-playback-rate-message";
import { createMediaSetPreloadMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-preload-message";
import { createMediaSetSrcMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-src-message";
import { createMediaSetVolumeMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-set-volume-message";
import type { ServerComponentInteraction } from "@matreshka/client-bff-protocol/types/server-component-interaction";
import { filter, Observable, of, Subscription, take, tap } from "rxjs";
import { ServerAction } from "../../../components/actions/server-action";
import { Action } from "../../../core/actions/action";
import { LocalAction } from "../../../core/actions/local-action";
import type { Client } from "../../../core/session/client";
import { runWithClient } from "../../../core/session/client-context";
import type { ComponentInstance } from "../../../core/types/component-instance";
import type { Componentable } from "../../../core/types/componentable";
import { incomingMessageObserver } from "../../../core/utils/incoming-message-observer";
import { targetedClientPlatformAction } from "../../utils/targeted-client-platform-action";
import {
  type MediaIncomingEvent,
  isMediaIncomingEvent,
  mediaEventName,
  mediaEventSchema,
} from "./media.schemas";
import type { MediaAction, MediaConfig, MediaEventConfig } from "./media.types";

export { MediaCrossOrigin, MediaKind, MediaPreload };

const EVENT_FIELDS: Record<keyof MediaEventConfig, string> = {
  onPlay: "play",
  onPause: "pause",
  onPlaying: "playing",
  onWaiting: "waiting",
  onEnded: "ended",
  onError: "error",
  onLoadedMetadata: "loadedmetadata",
  onSeeking: "seeking",
  onSeeked: "seeked",
  onVolumeChange: "volumechange",
  onRateChange: "ratechange",
  onTimeUpdate: "timeupdate",
  onEnterPictureInPicture: "enterpictureinpicture",
  onLeavePictureInPicture: "leavepictureinpicture",
};

type ParsedMediaAction = ServerAction<Componentable, unknown> | LocalAction;

/**
 * Сессия `HTMLMediaElement` на клиенте. Элемент не входит в дерево компонентов.
 * `id` — ключ клиентского реестра для будущего видеокомпонента.
 */
export abstract class Media {
  readonly id = "media-" + crypto.randomUUID();
  private readonly handlers = new Map<string, ParsedMediaAction[]>();
  private readonly rawConfig: MediaConfig;
  private sessionSubscription?: Subscription;
  private clientDestroySubscription?: Subscription;
  private ended = false;

  constructor(
    protected readonly client: Client,
    config: MediaConfig,
    private readonly kind: MediaKind,
  ) {
    this.rawConfig = config;
    this.bindEvents(config);
  }

  play(): Observable<void> {
    return this.send((scope) =>
      createMediaPlayMessage(scope, { mediaId: this.id }),
    );
  }

  pause(): Observable<void> {
    return this.send((scope) =>
      createMediaPauseMessage(scope, { mediaId: this.id }),
    );
  }

  load(): Observable<void> {
    return this.send((scope) =>
      createMediaLoadMessage(scope, { mediaId: this.id }),
    );
  }

  seek(time: number): Observable<void> {
    return this.send((scope) =>
      createMediaSeekMessage(scope, { mediaId: this.id, time }),
    );
  }

  setSrc(src: string): Observable<void> {
    return this.send((scope) =>
      createMediaSetSrcMessage(scope, { mediaId: this.id, src }),
    );
  }

  setVolume(volume: number): Observable<void> {
    return this.send((scope) =>
      createMediaSetVolumeMessage(scope, { mediaId: this.id, volume }),
    );
  }

  setMuted(muted: boolean): Observable<void> {
    return this.send((scope) =>
      createMediaSetMutedMessage(scope, { mediaId: this.id, muted }),
    );
  }

  setPlaybackRate(playbackRate: number): Observable<void> {
    return this.send((scope) =>
      createMediaSetPlaybackRateMessage(scope, {
        mediaId: this.id,
        playbackRate,
      }),
    );
  }

  setLoop(loop: boolean): Observable<void> {
    return this.send((scope) =>
      createMediaSetLoopMessage(scope, { mediaId: this.id, loop }),
    );
  }

  setPreload(preload: MediaPreload): Observable<void> {
    return this.send((scope) =>
      createMediaSetPreloadMessage(scope, { mediaId: this.id, preload }),
    );
  }

  destroy(): Observable<void> {
    if (this.ended) {
      return of(undefined);
    }
    return this.send((scope) =>
      createMediaDestroyMessage(scope, { mediaId: this.id }),
    ).pipe(tap(() => this.endSession()));
  }

  /** @internal */
  open(): Observable<void> {
    return targetedClientPlatformAction<void>(this.client, {
      outgoingMessage: (scope) =>
        runWithClient(this.client, () =>
          createMediaCreateMessage(scope, {
            mediaId: this.id,
            kind: this.kind,
            config: this.elementConfig(),
            interactions: this.serializeInteractions(),
          }),
        ),
    }).pipe(tap(() => this.startSession()));
  }

  protected send(
    outgoingMessage: (scope: string) => AnyBffToClientMessage,
  ): Observable<void> {
    return targetedClientPlatformAction<void>(this.client, {
      outgoingMessage,
    });
  }

  private elementConfig(): MediaElementConfig {
    const config = this.rawConfig;
    return {
      src: config.src,
      volume: config.volume,
      muted: config.muted,
      loop: config.loop,
      playbackRate: config.playbackRate,
      preload: config.preload,
      crossOrigin: config.crossOrigin,
      autoplay: config.autoplay,
    };
  }

  private bindEvents(config: MediaEventConfig): void {
    (Object.keys(EVENT_FIELDS) as (keyof MediaEventConfig)[]).forEach(
      (field) => {
        const actions = config[field];
        if (actions === undefined) {
          return;
        }
        const list = (Array.isArray(actions) ? actions : [actions]).map(
          (action) => this.parseAction(action as MediaAction<unknown>),
        );
        this.handlers.set(EVENT_FIELDS[field], list);
      },
    );
  }

  private parseAction(action: MediaAction<unknown>): ParsedMediaAction {
    if (action instanceof LocalAction || action instanceof ServerAction) {
      return action;
    }
    if (action instanceof Action) {
      throw new Error(
        "Media events accept LocalAction, ServerAction, or a server function",
      );
    }
    return new ServerAction(action);
  }

  private serializeInteractions(): Record<
    string,
    ServerComponentInteraction[]
  > {
    const interactions: Record<string, ServerComponentInteraction[]> = {};
    this.handlers.forEach((actions, event) => {
      interactions[event] = actions.map((action) => action.toJSON());
    });
    return interactions;
  }

  private startSession(): void {
    if (this.sessionSubscription || this.ended) {
      return;
    }
    this.sessionSubscription = this.client.incomingMessage$
      .pipe(
        filter(
          (message): message is MediaIncomingEvent =>
            isMediaIncomingEvent(message) && message.target === this.id,
        ),
      )
      .subscribe(
        incomingMessageObserver(this.client, (message) => {
          const parsed = mediaEventSchema(message).safeParse(message.payload);
          if (!parsed.success) {
            this.client.error$.next(
              `Invalid media event payload: ${message.type}`,
            );
            return;
          }
          const { handlers, ...payload } = parsed.data;
          this.emit(mediaEventName(message), payload, handlers);
        }),
      );
    this.clientDestroySubscription = this.client.destroy$
      .pipe(take(1))
      .subscribe(() => this.endSession());
  }

  private emit(event: string, payload: object, handlers: number[]): void {
    const actions = this.handlers.get(event);
    if (!actions) {
      return;
    }
    for (const index of handlers) {
      const action = actions[index];
      if (!(action instanceof ServerAction)) {
        continue;
      }
      action.execute({
        payload,
        instance: { client: this.client } as ComponentInstance,
      });
    }
  }

  private endSession(): void {
    if (this.ended) {
      return;
    }
    this.ended = true;
    this.sessionSubscription?.unsubscribe();
    this.clientDestroySubscription?.unsubscribe();
  }
}

export class Audio extends Media {
  constructor(client: Client, config: MediaConfig) {
    super(client, config, MediaKind.Audio);
  }
}

export class Video extends Media {
  constructor(client: Client, config: MediaConfig) {
    super(client, config, MediaKind.Video);
  }

  requestPictureInPicture(): Observable<void> {
    return this.send((scope) =>
      createMediaRequestPictureInPictureMessage(scope, { mediaId: this.id }),
    );
  }

  exitPictureInPicture(): Observable<void> {
    return this.send((scope) =>
      createMediaExitPictureInPictureMessage(scope, { mediaId: this.id }),
    );
  }
}

export type * from "./media.types";
