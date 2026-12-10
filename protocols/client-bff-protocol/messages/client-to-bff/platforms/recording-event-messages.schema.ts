import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const recordingEventHandlersSchema = z.object({ ...handlersShape });

export const recordingProgressEventPayloadSchema =
  recordingEventHandlersSchema.extend({
    duration: z.number(),
  });

export const recordingErrorEventPayloadSchema =
  recordingEventHandlersSchema.extend({
    message: z.string(),
  });

export const recordingStartEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.RecordingStartEvent),
  payload: recordingProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const recordingPauseEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.RecordingPauseEvent),
  payload: recordingProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const recordingResumeEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.RecordingResumeEvent),
  payload: recordingProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const recordingStopEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.RecordingStopEvent),
  payload: recordingProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const recordingTimeUpdateEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.RecordingTimeUpdateEvent),
  payload: recordingProgressEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});

export const recordingErrorEventMessageSchema = z.object({
  type: z.literal(ClientToBffType.RecordingErrorEvent),
  payload: recordingErrorEventPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
