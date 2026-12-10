import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import {
  type MediaEndedEventMessage,
  type MediaEnterPictureInPictureEventMessage,
  type MediaErrorEventMessage,
  type MediaLeavePictureInPictureEventMessage,
  type MediaLoadedMetadataEventMessage,
  type MediaPauseEventMessage,
  type MediaPlayEventMessage,
  type MediaPlayingEventMessage,
  type MediaRateChangeEventMessage,
  type MediaSeekedEventMessage,
  type MediaSeekingEventMessage,
  type MediaTimeUpdateEventMessage,
  type MediaVolumeChangeEventMessage,
  type MediaWaitingEventMessage,
} from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/media-event-messages";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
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
    isType(ClientToBffType.MediaPlayEvent)(message) ||
    isType(ClientToBffType.MediaPauseEvent)(message) ||
    isType(ClientToBffType.MediaPlayingEvent)(message) ||
    isType(ClientToBffType.MediaWaitingEvent)(message) ||
    isType(ClientToBffType.MediaEndedEvent)(message) ||
    isType(ClientToBffType.MediaLoadedMetadataEvent)(message) ||
    isType(ClientToBffType.MediaSeekingEvent)(message) ||
    isType(ClientToBffType.MediaSeekedEvent)(message) ||
    isType(ClientToBffType.MediaTimeUpdateEvent)(message) ||
    isType(ClientToBffType.MediaVolumeChangeEvent)(message) ||
    isType(ClientToBffType.MediaRateChangeEvent)(message) ||
    isType(ClientToBffType.MediaErrorEvent)(message) ||
    isType(ClientToBffType.MediaEnterPictureInPictureEvent)(message) ||
    isType(ClientToBffType.MediaLeavePictureInPictureEvent)(message)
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
  if (isType(ClientToBffType.MediaVolumeChangeEvent)(message)) {
    return mediaVolumeEventSchema;
  }
  if (isType(ClientToBffType.MediaRateChangeEvent)(message)) {
    return mediaRateEventSchema;
  }
  if (isType(ClientToBffType.MediaErrorEvent)(message)) {
    return mediaErrorEventSchema;
  }
  if (
    isType(ClientToBffType.MediaEnterPictureInPictureEvent)(message) ||
    isType(ClientToBffType.MediaLeavePictureInPictureEvent)(message)
  ) {
    return mediaPictureInPictureEventSchema;
  }
  return mediaProgressEventSchema;
}

export function mediaEventName(message: MediaIncomingEvent): string {
  if (isType(ClientToBffType.MediaPlayEvent)(message)) {
    return "play";
  }
  if (isType(ClientToBffType.MediaPauseEvent)(message)) {
    return "pause";
  }
  if (isType(ClientToBffType.MediaPlayingEvent)(message)) {
    return "playing";
  }
  if (isType(ClientToBffType.MediaWaitingEvent)(message)) {
    return "waiting";
  }
  if (isType(ClientToBffType.MediaEndedEvent)(message)) {
    return "ended";
  }
  if (isType(ClientToBffType.MediaLoadedMetadataEvent)(message)) {
    return "loadedmetadata";
  }
  if (isType(ClientToBffType.MediaSeekingEvent)(message)) {
    return "seeking";
  }
  if (isType(ClientToBffType.MediaSeekedEvent)(message)) {
    return "seeked";
  }
  if (isType(ClientToBffType.MediaTimeUpdateEvent)(message)) {
    return "timeupdate";
  }
  if (isType(ClientToBffType.MediaVolumeChangeEvent)(message)) {
    return "volumechange";
  }
  if (isType(ClientToBffType.MediaRateChangeEvent)(message)) {
    return "ratechange";
  }
  if (isType(ClientToBffType.MediaErrorEvent)(message)) {
    return "error";
  }
  if (isType(ClientToBffType.MediaEnterPictureInPictureEvent)(message)) {
    return "enterpictureinpicture";
  }
  return "leavepictureinpicture";
}
