import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { recordingResumeMessageSchema } from "./recording-resume-message.schema";

export type RecordingResumeMessage = z.infer<
  typeof recordingResumeMessageSchema
>;

export function createRecordingResumeMessage(
  target: string,
  payload: RecordingResumeMessage["payload"],
): RecordingResumeMessage {
  return pingable<RecordingResumeMessage>({
    type: BffToClientType.RecordingResume,
    target,
    payload,
  });
}
