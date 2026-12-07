import type { MediaElementConfig } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/media-create-message";
import {
  ServerAction,
  type ServerActionHandler,
} from "../../../components/actions/server-action";
import { LocalAction } from "../../../core/actions/local-action";
import type { Componentable } from "../../../core/types/componentable";

export type MediaProgressPayload = {
  currentTime: number;
  duration: number;
};

export type MediaVolumePayload = {
  volume: number;
  muted: boolean;
};

export type MediaRatePayload = {
  playbackRate: number;
};

export type MediaErrorPayload = {
  message: string;
};

/** Одно действие или массив локальных и серверных, как `onClick` у компонента. */
export type MediaAction<Payload> =
  | ServerAction<Componentable, Payload>
  | ServerActionHandler<Componentable, Payload>
  | LocalAction;

export type MediaActionList<Payload> =
  | MediaAction<Payload>
  | MediaAction<Payload>[];

export type MediaEventConfig = {
  onPlay?: MediaActionList<MediaProgressPayload>;
  onPause?: MediaActionList<MediaProgressPayload>;
  onPlaying?: MediaActionList<MediaProgressPayload>;
  onWaiting?: MediaActionList<MediaProgressPayload>;
  onEnded?: MediaActionList<MediaProgressPayload>;
  onError?: MediaActionList<MediaErrorPayload>;
  onLoadedMetadata?: MediaActionList<MediaProgressPayload>;
  onSeeking?: MediaActionList<MediaProgressPayload>;
  onSeeked?: MediaActionList<MediaProgressPayload>;
  onVolumeChange?: MediaActionList<MediaVolumePayload>;
  onRateChange?: MediaActionList<MediaRatePayload>;
  onTimeUpdate?: MediaActionList<MediaProgressPayload>;
  onEnterPictureInPicture?: MediaActionList<Record<string, never>>;
  onLeavePictureInPicture?: MediaActionList<Record<string, never>>;
};

export type MediaConfig = MediaElementConfig & MediaEventConfig;
