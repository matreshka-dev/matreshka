import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const mediaEventHandlersSchema = z.object({ ...handlersShape });

export const mediaProgressEventPayloadSchema = mediaEventHandlersSchema.extend({
  currentTime: z.number(),
  duration: z.number(),
});

export const mediaVolumeEventPayloadSchema = mediaEventHandlersSchema.extend({
  volume: z.number(),
  muted: z.boolean(),
});

export const mediaRateEventPayloadSchema = mediaEventHandlersSchema.extend({
  playbackRate: z.number(),
});

export const mediaErrorEventPayloadSchema = mediaEventHandlersSchema.extend({
  message: z.string(),
});

export const mediaPlayEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaPlayEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaPauseEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaPauseEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaPlayingEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaPlayingEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaWaitingEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaWaitingEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaEndedEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaEndedEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaLoadedMetadataEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaLoadedMetadataEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaSeekingEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaSeekingEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaSeekedEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaSeekedEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaTimeUpdateEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaTimeUpdateEvent),
  payload: mediaProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaVolumeChangeEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaVolumeChangeEvent),
  payload: mediaVolumeEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaRateChangeEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaRateChangeEvent),
  payload: mediaRateEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaErrorEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaErrorEvent),
  payload: mediaErrorEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaEnterPictureInPictureEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaEnterPictureInPictureEvent),
  payload: mediaEventHandlersSchema,
  ...targetedShape,
  ...reliableShape,
});

export const mediaLeavePictureInPictureEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.MediaLeavePictureInPictureEvent),
  payload: mediaEventHandlersSchema,
  ...targetedShape,
  ...reliableShape,
});
