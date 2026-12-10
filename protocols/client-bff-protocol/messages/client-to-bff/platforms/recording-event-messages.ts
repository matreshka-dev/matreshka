import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type {
  recordingErrorEventMessageSchema,
  recordingErrorEventPayloadSchema,
  recordingEventHandlersSchema,
  recordingPauseEventMessageSchema,
  recordingProgressEventPayloadSchema,
  recordingResumeEventMessageSchema,
  recordingStartEventMessageSchema,
  recordingStopEventMessageSchema,
  recordingTimeUpdateEventMessageSchema,
} from "./recording-event-messages.schema";

export type RecordingEventHandlers = z.infer<
  typeof recordingEventHandlersSchema
>;
export type RecordingProgressEventPayload = z.infer<
  typeof recordingProgressEventPayloadSchema
>;
export type RecordingErrorEventPayload = z.infer<
  typeof recordingErrorEventPayloadSchema
>;

export type RecordingStartEventMessage = z.infer<
  typeof recordingStartEventMessageSchema
>;

export function createRecordingStartEventMessage(
  target: string,
  payload: RecordingProgressEventPayload,
): RecordingStartEventMessage {
  return pingable<RecordingStartEventMessage>({
    type: ClientToBffType.RecordingStartEvent,
    target,
    payload,
  });
}

export type RecordingPauseEventMessage = z.infer<
  typeof recordingPauseEventMessageSchema
>;

export function createRecordingPauseEventMessage(
  target: string,
  payload: RecordingProgressEventPayload,
): RecordingPauseEventMessage {
  return pingable<RecordingPauseEventMessage>({
    type: ClientToBffType.RecordingPauseEvent,
    target,
    payload,
  });
}

export type RecordingResumeEventMessage = z.infer<
  typeof recordingResumeEventMessageSchema
>;

export function createRecordingResumeEventMessage(
  target: string,
  payload: RecordingProgressEventPayload,
): RecordingResumeEventMessage {
  return pingable<RecordingResumeEventMessage>({
    type: ClientToBffType.RecordingResumeEvent,
    target,
    payload,
  });
}

export type RecordingStopEventMessage = z.infer<
  typeof recordingStopEventMessageSchema
>;

export function createRecordingStopEventMessage(
  target: string,
  payload: RecordingProgressEventPayload,
): RecordingStopEventMessage {
  return pingable<RecordingStopEventMessage>({
    type: ClientToBffType.RecordingStopEvent,
    target,
    payload,
  });
}

export type RecordingTimeUpdateEventMessage = z.infer<
  typeof recordingTimeUpdateEventMessageSchema
>;

export function createRecordingTimeUpdateEventMessage(
  target: string,
  payload: RecordingProgressEventPayload,
): RecordingTimeUpdateEventMessage {
  return pingable<RecordingTimeUpdateEventMessage>({
    type: ClientToBffType.RecordingTimeUpdateEvent,
    target,
    payload,
  });
}

export type RecordingErrorEventMessage = z.infer<
  typeof recordingErrorEventMessageSchema
>;

export function createRecordingErrorEventMessage(
  target: string,
  payload: RecordingErrorEventPayload,
): RecordingErrorEventMessage {
  return pingable<RecordingErrorEventMessage>({
    type: ClientToBffType.RecordingErrorEvent,
    target,
    payload,
  });
}
