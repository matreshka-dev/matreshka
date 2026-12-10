import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type {
  mediaEndedEventMessageSchema,
  mediaEnterPictureInPictureEventMessageSchema,
  mediaErrorEventMessageSchema,
  mediaErrorEventPayloadSchema,
  mediaEventHandlersSchema,
  mediaLeavePictureInPictureEventMessageSchema,
  mediaLoadedMetadataEventMessageSchema,
  mediaPauseEventMessageSchema,
  mediaPlayEventMessageSchema,
  mediaPlayingEventMessageSchema,
  mediaProgressEventPayloadSchema,
  mediaRateChangeEventMessageSchema,
  mediaRateEventPayloadSchema,
  mediaSeekedEventMessageSchema,
  mediaSeekingEventMessageSchema,
  mediaTimeUpdateEventMessageSchema,
  mediaVolumeChangeEventMessageSchema,
  mediaVolumeEventPayloadSchema,
  mediaWaitingEventMessageSchema,
} from "./media-event-messages.schema";

export type MediaEventHandlers = z.infer<typeof mediaEventHandlersSchema>;
export type MediaProgressEventPayload = z.infer<
  typeof mediaProgressEventPayloadSchema
>;
export type MediaVolumeEventPayload = z.infer<
  typeof mediaVolumeEventPayloadSchema
>;
export type MediaRateEventPayload = z.infer<typeof mediaRateEventPayloadSchema>;
export type MediaErrorEventPayload = z.infer<
  typeof mediaErrorEventPayloadSchema
>;

export type MediaPlayEventMessage = z.infer<typeof mediaPlayEventMessageSchema>;

export function createMediaPlayEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaPlayEventMessage {
  return pingable<MediaPlayEventMessage>({
    type: ClientToBffType.MediaPlayEvent,
    target,
    payload,
  });
}

export type MediaPauseEventMessage = z.infer<
  typeof mediaPauseEventMessageSchema
>;

export function createMediaPauseEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaPauseEventMessage {
  return pingable<MediaPauseEventMessage>({
    type: ClientToBffType.MediaPauseEvent,
    target,
    payload,
  });
}

export type MediaPlayingEventMessage = z.infer<
  typeof mediaPlayingEventMessageSchema
>;

export function createMediaPlayingEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaPlayingEventMessage {
  return pingable<MediaPlayingEventMessage>({
    type: ClientToBffType.MediaPlayingEvent,
    target,
    payload,
  });
}

export type MediaWaitingEventMessage = z.infer<
  typeof mediaWaitingEventMessageSchema
>;

export function createMediaWaitingEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaWaitingEventMessage {
  return pingable<MediaWaitingEventMessage>({
    type: ClientToBffType.MediaWaitingEvent,
    target,
    payload,
  });
}

export type MediaEndedEventMessage = z.infer<
  typeof mediaEndedEventMessageSchema
>;

export function createMediaEndedEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaEndedEventMessage {
  return pingable<MediaEndedEventMessage>({
    type: ClientToBffType.MediaEndedEvent,
    target,
    payload,
  });
}

export type MediaLoadedMetadataEventMessage = z.infer<
  typeof mediaLoadedMetadataEventMessageSchema
>;

export function createMediaLoadedMetadataEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaLoadedMetadataEventMessage {
  return pingable<MediaLoadedMetadataEventMessage>({
    type: ClientToBffType.MediaLoadedMetadataEvent,
    target,
    payload,
  });
}

export type MediaSeekingEventMessage = z.infer<
  typeof mediaSeekingEventMessageSchema
>;

export function createMediaSeekingEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaSeekingEventMessage {
  return pingable<MediaSeekingEventMessage>({
    type: ClientToBffType.MediaSeekingEvent,
    target,
    payload,
  });
}

export type MediaSeekedEventMessage = z.infer<
  typeof mediaSeekedEventMessageSchema
>;

export function createMediaSeekedEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaSeekedEventMessage {
  return pingable<MediaSeekedEventMessage>({
    type: ClientToBffType.MediaSeekedEvent,
    target,
    payload,
  });
}

export type MediaTimeUpdateEventMessage = z.infer<
  typeof mediaTimeUpdateEventMessageSchema
>;

export function createMediaTimeUpdateEventMessage(
  target: string,
  payload: MediaProgressEventPayload,
): MediaTimeUpdateEventMessage {
  return pingable<MediaTimeUpdateEventMessage>({
    type: ClientToBffType.MediaTimeUpdateEvent,
    target,
    payload,
  });
}

export type MediaVolumeChangeEventMessage = z.infer<
  typeof mediaVolumeChangeEventMessageSchema
>;

export function createMediaVolumeChangeEventMessage(
  target: string,
  payload: MediaVolumeEventPayload,
): MediaVolumeChangeEventMessage {
  return pingable<MediaVolumeChangeEventMessage>({
    type: ClientToBffType.MediaVolumeChangeEvent,
    target,
    payload,
  });
}

export type MediaRateChangeEventMessage = z.infer<
  typeof mediaRateChangeEventMessageSchema
>;

export function createMediaRateChangeEventMessage(
  target: string,
  payload: MediaRateEventPayload,
): MediaRateChangeEventMessage {
  return pingable<MediaRateChangeEventMessage>({
    type: ClientToBffType.MediaRateChangeEvent,
    target,
    payload,
  });
}

export type MediaErrorEventMessage = z.infer<
  typeof mediaErrorEventMessageSchema
>;

export function createMediaErrorEventMessage(
  target: string,
  payload: MediaErrorEventPayload,
): MediaErrorEventMessage {
  return pingable<MediaErrorEventMessage>({
    type: ClientToBffType.MediaErrorEvent,
    target,
    payload,
  });
}

export type MediaEnterPictureInPictureEventMessage = z.infer<
  typeof mediaEnterPictureInPictureEventMessageSchema
>;

export function createMediaEnterPictureInPictureEventMessage(
  target: string,
  payload: MediaEventHandlers,
): MediaEnterPictureInPictureEventMessage {
  return pingable<MediaEnterPictureInPictureEventMessage>({
    type: ClientToBffType.MediaEnterPictureInPictureEvent,
    target,
    payload,
  });
}

export type MediaLeavePictureInPictureEventMessage = z.infer<
  typeof mediaLeavePictureInPictureEventMessageSchema
>;

export function createMediaLeavePictureInPictureEventMessage(
  target: string,
  payload: MediaEventHandlers,
): MediaLeavePictureInPictureEventMessage {
  return pingable<MediaLeavePictureInPictureEventMessage>({
    type: ClientToBffType.MediaLeavePictureInPictureEvent,
    target,
    payload,
  });
}
