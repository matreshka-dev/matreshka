import {
  RecordingErrorEventMessage,
  RecordingPauseEventMessage,
  RecordingResumeEventMessage,
  RecordingStartEventMessage,
  RecordingStopEventMessage,
  RecordingTimeUpdateEventMessage,
} from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/recording-event-messages";
import { z } from "zod";

export type RecordingIncomingEvent =
  | RecordingStartEventMessage
  | RecordingPauseEventMessage
  | RecordingResumeEventMessage
  | RecordingStopEventMessage
  | RecordingTimeUpdateEventMessage
  | RecordingErrorEventMessage;

export function isRecordingIncomingEvent(
  message: unknown,
): message is RecordingIncomingEvent {
  return (
    message instanceof RecordingStartEventMessage ||
    message instanceof RecordingPauseEventMessage ||
    message instanceof RecordingResumeEventMessage ||
    message instanceof RecordingStopEventMessage ||
    message instanceof RecordingTimeUpdateEventMessage ||
    message instanceof RecordingErrorEventMessage
  );
}

export const recordingHandlersSchema = z.array(z.number().int().nonnegative());
export const recordingProgressEventSchema = z.strictObject({
  duration: z.number(),
  handlers: recordingHandlersSchema,
});
export const recordingErrorEventSchema = z.strictObject({
  message: z.string(),
  handlers: recordingHandlersSchema,
});

export function recordingEventSchema(message: RecordingIncomingEvent) {
  if (message instanceof RecordingErrorEventMessage) {
    return recordingErrorEventSchema;
  }
  return recordingProgressEventSchema;
}

export function recordingEventName(message: RecordingIncomingEvent): string {
  if (message instanceof RecordingStartEventMessage) {
    return "start";
  }
  if (message instanceof RecordingPauseEventMessage) {
    return "pause";
  }
  if (message instanceof RecordingResumeEventMessage) {
    return "resume";
  }
  if (message instanceof RecordingStopEventMessage) {
    return "stop";
  }
  if (message instanceof RecordingTimeUpdateEventMessage) {
    return "timeupdate";
  }
  return "error";
}
