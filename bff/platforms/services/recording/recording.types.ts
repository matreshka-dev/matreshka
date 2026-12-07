import {
  ServerAction,
  type ServerActionHandler,
} from "../../../components/actions/server-action";
import { LocalAction } from "../../../core/actions/local-action";
import type { Componentable } from "../../../core/types/componentable";
import type { MediaStreamRef } from "../media";

export type RecordingProgressPayload = {
  duration: number;
};

export type RecordingErrorPayload = {
  message: string;
};

/** Одно действие или массив локальных и серверных, как у Media. */
export type RecordingAction<Payload> =
  | ServerAction<Componentable, Payload>
  | ServerActionHandler<Componentable, Payload>
  | LocalAction;

export type RecordingActionList<Payload> =
  | RecordingAction<Payload>
  | RecordingAction<Payload>[];

export type RecordingEventConfig = {
  onStart?: RecordingActionList<RecordingProgressPayload>;
  onPause?: RecordingActionList<RecordingProgressPayload>;
  onResume?: RecordingActionList<RecordingProgressPayload>;
  onStop?: RecordingActionList<RecordingProgressPayload>;
  onError?: RecordingActionList<RecordingErrorPayload>;
  onTimeUpdate?: RecordingActionList<RecordingProgressPayload>;
};

export type RecordingConfig = RecordingEventConfig & {
  streams: MediaStreamRef | MediaStreamRef[];
  mimeType?: string;
};
