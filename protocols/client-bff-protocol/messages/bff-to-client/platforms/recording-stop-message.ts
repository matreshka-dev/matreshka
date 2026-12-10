import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { recordingStopMessageSchema } from "./recording-stop-message.schema";

export type RecordingStopMessage = z.infer<typeof recordingStopMessageSchema>;

export function createRecordingStopMessage(
  target: string,
  payload: RecordingStopMessage["payload"],
): RecordingStopMessage {
  return pingable<RecordingStopMessage>({
    type: BffToClientType.RecordingStop,
    target,
    payload,
  });
}
