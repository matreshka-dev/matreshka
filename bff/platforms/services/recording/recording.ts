import { MediaKind } from "@matreshka/client-bff-protocol/enums/media-kind";
import { type AnyBffToClientMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-message";
import { createRecordingCreateMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-create-message";
import { createRecordingDestroyMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-destroy-message";
import { createRecordingPauseMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-pause-message";
import { createRecordingResumeMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-resume-message";
import { createRecordingStartMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-start-message";
import { createRecordingStopMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/recording-stop-message";
import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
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
import { LocalFile } from "../local-file";
import {
  type RecordingIncomingEvent,
  isRecordingIncomingEvent,
  recordingEventName,
  recordingEventSchema,
} from "./recording.schemas";
import type {
  RecordingAction,
  RecordingConfig,
  RecordingEventConfig,
} from "./recording.types";

export { MediaKind };

type ParsedRecordingAction = ServerAction<Componentable, unknown> | LocalAction;

const EVENT_FIELDS: Record<keyof RecordingEventConfig, string> = {
  onStart: "start",
  onPause: "pause",
  onResume: "resume",
  onStop: "stop",
  onError: "error",
  onTimeUpdate: "timeupdate",
};

/**
 * Сессия `MediaRecorder` на клиенте поверх одного или нескольких `MediaStreamRef`.
 */
export class Recording {
  readonly id = "recording-" + crypto.randomUUID();
  private readonly handlers = new Map<string, ParsedRecordingAction[]>();
  private readonly streamIds: string[];
  private readonly mimeType?: string;
  private sessionSubscription?: Subscription;
  private clientDestroySubscription?: Subscription;
  private ended = false;

  constructor(
    private readonly client: Client,
    config: RecordingConfig,
  ) {
    const streams = Array.isArray(config.streams)
      ? config.streams
      : [config.streams];
    if (streams.length === 0) {
      throw new Error("Recording requires at least one MediaStreamRef");
    }
    this.streamIds = streams.map((stream) => stream.id);
    this.mimeType = config.mimeType;
    this.bindEvents(config);
  }

  start(): Observable<void> {
    return this.send((scope) =>
      createRecordingStartMessage(scope, { recordingId: this.id }),
    );
  }

  pause(): Observable<void> {
    return this.send((scope) =>
      createRecordingPauseMessage(scope, { recordingId: this.id }),
    );
  }

  resume(): Observable<void> {
    return this.send((scope) =>
      createRecordingResumeMessage(scope, { recordingId: this.id }),
    );
  }

  stop(): Observable<LocalFile> {
    return targetedClientPlatformAction<LocalFile>(this.client, {
      outgoingMessage: (scope) =>
        createRecordingStopMessage(scope, { recordingId: this.id }),
      parseSuccess: (unsafeMessage) => {
        if (!isType(ClientToBffType.RecordingStopSuccess)(unsafeMessage)) {
          return;
        }
        return new LocalFile(this.client, unsafeMessage.payload);
      },
    });
  }

  destroy(): Observable<void> {
    if (this.ended) {
      return of(undefined);
    }
    return this.send((scope) =>
      createRecordingDestroyMessage(scope, { recordingId: this.id }),
    ).pipe(tap(() => this.endSession()));
  }

  /** @internal */
  open(): Observable<void> {
    return targetedClientPlatformAction<void>(this.client, {
      outgoingMessage: (scope) =>
        runWithClient(this.client, () =>
          createRecordingCreateMessage(scope, {
            recordingId: this.id,
            streamIds: this.streamIds,
            mimeType: this.mimeType,
            interactions: this.serializeInteractions(),
          }),
        ),
    }).pipe(tap(() => this.startSession()));
  }

  private send(
    outgoingMessage: (scope: string) => AnyBffToClientMessage,
  ): Observable<void> {
    return targetedClientPlatformAction<void>(this.client, {
      outgoingMessage,
    });
  }

  private bindEvents(config: RecordingEventConfig): void {
    (Object.keys(EVENT_FIELDS) as (keyof RecordingEventConfig)[]).forEach(
      (field) => {
        const actions = config[field];
        if (actions === undefined) {
          return;
        }
        const list = (Array.isArray(actions) ? actions : [actions]).map(
          (action) => this.parseAction(action as RecordingAction<unknown>),
        );
        this.handlers.set(EVENT_FIELDS[field], list);
      },
    );
  }

  private parseAction(action: RecordingAction<unknown>): ParsedRecordingAction {
    if (action instanceof LocalAction || action instanceof ServerAction) {
      return action;
    }
    if (action instanceof Action) {
      throw new Error(
        "Recording events accept LocalAction, ServerAction, or a server function",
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
          (message): message is RecordingIncomingEvent =>
            isRecordingIncomingEvent(message) && message.target === this.id,
        ),
      )
      .subscribe(
        incomingMessageObserver(this.client, (message) => {
          const parsed = recordingEventSchema(message).safeParse(
            message.payload,
          );
          if (!parsed.success) {
            this.client.error$.next(
              `Invalid recording event payload: ${message.type}`,
            );
            return;
          }
          const { handlers, ...payload } = parsed.data;
          this.emit(recordingEventName(message), payload, handlers);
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

export type * from "./recording.types";
