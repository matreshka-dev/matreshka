import {
  MediaEndedEventMessage,
  MediaEnterPictureInPictureEventMessage,
  MediaErrorEventMessage,
  MediaLeavePictureInPictureEventMessage,
  MediaLoadedMetadataEventMessage,
  MediaPauseEventMessage,
  MediaPlayEventMessage,
  MediaPlayingEventMessage,
  MediaRateChangeEventMessage,
  MediaSeekedEventMessage,
  MediaSeekingEventMessage,
  MediaTimeUpdateEventMessage,
  MediaVolumeChangeEventMessage,
  MediaWaitingEventMessage,
} from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/media-event-messages";
import { z } from "zod";

export type MediaIncomingEvent =
  | MediaPlayEventMessage
  | MediaPauseEventMessage
  | MediaPlayingEventMessage
  | MediaWaitingEventMessage
  | MediaEndedEventMessage
  | MediaLoadedMetadataEventMessage
  | MediaSeekingEventMessage
  | MediaSeekedEventMessage
  | MediaTimeUpdateEventMessage
  | MediaVolumeChangeEventMessage
  | MediaRateChangeEventMessage
  | MediaErrorEventMessage
  | MediaEnterPictureInPictureEventMessage
  | MediaLeavePictureInPictureEventMessage;

export function isMediaIncomingEvent(
  message: unknown,
): message is MediaIncomingEvent {
  return (
    message instanceof MediaPlayEventMessage ||
    message instanceof MediaPauseEventMessage ||
    message instanceof MediaPlayingEventMessage ||
    message instanceof MediaWaitingEventMessage ||
    message instanceof MediaEndedEventMessage ||
    message instanceof MediaLoadedMetadataEventMessage ||
    message instanceof MediaSeekingEventMessage ||
    message instanceof MediaSeekedEventMessage ||
    message instanceof MediaTimeUpdateEventMessage ||
    message instanceof MediaVolumeChangeEventMessage ||
    message instanceof MediaRateChangeEventMessage ||
    message instanceof MediaErrorEventMessage ||
    message instanceof MediaEnterPictureInPictureEventMessage ||
    message instanceof MediaLeavePictureInPictureEventMessage
  );
}

export const mediaHandlersSchema = z.array(z.number().int().nonnegative());
export const mediaProgressEventSchema = z.strictObject({
  currentTime: z.number(),
  duration: z.number(),
  handlers: mediaHandlersSchema,
});
export const mediaVolumeEventSchema = z.strictObject({
  volume: z.number(),
  muted: z.boolean(),
  handlers: mediaHandlersSchema,
});
export const mediaRateEventSchema = z.strictObject({
  playbackRate: z.number(),
  handlers: mediaHandlersSchema,
});
export const mediaErrorEventSchema = z.strictObject({
  message: z.string(),
  handlers: mediaHandlersSchema,
});
export const mediaPictureInPictureEventSchema = z.strictObject({
  handlers: mediaHandlersSchema,
});

export function mediaEventSchema(message: MediaIncomingEvent) {
  if (message instanceof MediaVolumeChangeEventMessage) {
    return mediaVolumeEventSchema;
  }
  if (message instanceof MediaRateChangeEventMessage) {
    return mediaRateEventSchema;
  }
  if (message instanceof MediaErrorEventMessage) {
    return mediaErrorEventSchema;
  }
  if (
    message instanceof MediaEnterPictureInPictureEventMessage ||
    message instanceof MediaLeavePictureInPictureEventMessage
  ) {
    return mediaPictureInPictureEventSchema;
  }
  return mediaProgressEventSchema;
}

export function mediaEventName(message: MediaIncomingEvent): string {
  if (message instanceof MediaPlayEventMessage) {
    return "play";
  }
  if (message instanceof MediaPauseEventMessage) {
    return "pause";
  }
  if (message instanceof MediaPlayingEventMessage) {
    return "playing";
  }
  if (message instanceof MediaWaitingEventMessage) {
    return "waiting";
  }
  if (message instanceof MediaEndedEventMessage) {
    return "ended";
  }
  if (message instanceof MediaLoadedMetadataEventMessage) {
    return "loadedmetadata";
  }
  if (message instanceof MediaSeekingEventMessage) {
    return "seeking";
  }
  if (message instanceof MediaSeekedEventMessage) {
    return "seeked";
  }
  if (message instanceof MediaTimeUpdateEventMessage) {
    return "timeupdate";
  }
  if (message instanceof MediaVolumeChangeEventMessage) {
    return "volumechange";
  }
  if (message instanceof MediaRateChangeEventMessage) {
    return "ratechange";
  }
  if (message instanceof MediaErrorEventMessage) {
    return "error";
  }
  if (message instanceof MediaEnterPictureInPictureEventMessage) {
    return "enterpictureinpicture";
  }
  return "leavepictureinpicture";
}
