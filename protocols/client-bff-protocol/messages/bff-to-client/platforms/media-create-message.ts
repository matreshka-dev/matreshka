import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { MediaCrossOrigin } from "../../../enums/media-cross-origin";
import type { MediaKind } from "../../../enums/media-kind";
import type { MediaPreload } from "../../../enums/media-preload";
import type { ServerComponentInteraction } from "../../../types/server-component-interaction";

export type MediaCreateMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MediaCreate,
      {
        mediaId: string;
        kind: MediaKind;
        config: {
          src?: string;
          volume?: number;
          muted?: boolean;
          loop?: boolean;
          playbackRate?: number;
          preload?: MediaPreload;
          crossOrigin?: MediaCrossOrigin;
          autoplay?: boolean;
        };
        interactions: Record<string, ServerComponentInteraction[]>;
      }
    >
  >
>;

export type MediaCreatePayload = MediaCreateMessage["payload"];

/** Начальные свойства `HTMLMediaElement`, без обработчиков. */
export type MediaElementConfig = MediaCreatePayload["config"];

export function createMediaCreateMessage(
  target: string,
  payload: MediaCreatePayload,
): MediaCreateMessage {
  return pingable<MediaCreateMessage>({
    type: BffToClientType.MediaCreate,
    target,
    payload,
  });
}
