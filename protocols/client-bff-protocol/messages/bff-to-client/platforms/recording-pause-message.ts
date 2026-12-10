import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { recordingPauseMessageSchema } from "./recording-pause-message.schema";

export type RecordingPauseMessage = z.infer<typeof recordingPauseMessageSchema>;

export function createRecordingPauseMessage(
  target: string,
  payload: RecordingPauseMessage["payload"],
): RecordingPauseMessage {
  return pingable<RecordingPauseMessage>({
    type: BffToClientType.RecordingPause,
    target,
    payload,
  });
}
