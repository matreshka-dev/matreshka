import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import {
  type RecordingErrorEventMessage,
  type RecordingPauseEventMessage,
  type RecordingResumeEventMessage,
  type RecordingStartEventMessage,
  type RecordingStopEventMessage,
  type RecordingTimeUpdateEventMessage,
} from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/recording-event-messages";
import { isType } from "@matreshka/client-bff-protocol/messages/message";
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
    isType(ClientToBffType.RecordingStartEvent)(message) ||
    isType(ClientToBffType.RecordingPauseEvent)(message) ||
    isType(ClientToBffType.RecordingResumeEvent)(message) ||
    isType(ClientToBffType.RecordingStopEvent)(message) ||
    isType(ClientToBffType.RecordingTimeUpdateEvent)(message) ||
    isType(ClientToBffType.RecordingErrorEvent)(message)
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
  if (isType(ClientToBffType.RecordingErrorEvent)(message)) {
    return recordingErrorEventSchema;
  }
  return recordingProgressEventSchema;
}

export function recordingEventName(message: RecordingIncomingEvent): string {
  if (isType(ClientToBffType.RecordingStartEvent)(message)) {
    return "start";
  }
  if (isType(ClientToBffType.RecordingPauseEvent)(message)) {
    return "pause";
  }
  if (isType(ClientToBffType.RecordingResumeEvent)(message)) {
    return "resume";
  }
  if (isType(ClientToBffType.RecordingStopEvent)(message)) {
    return "stop";
  }
  if (isType(ClientToBffType.RecordingTimeUpdateEvent)(message)) {
    return "timeupdate";
  }
  return "error";
}
