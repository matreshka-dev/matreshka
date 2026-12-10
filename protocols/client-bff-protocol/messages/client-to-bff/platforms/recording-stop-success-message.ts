import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { recordingStopSuccessMessageSchema } from "./recording-stop-success-message.schema";

export type RecordingStopSuccessMessage = z.infer<
  typeof recordingStopSuccessMessageSchema
>;
export type RecordingStopSuccessPayload =
  RecordingStopSuccessMessage["payload"];

export function createRecordingStopSuccessMessage(
  target: string,
  payload: RecordingStopSuccessPayload,
): RecordingStopSuccessMessage {
  return pingable<RecordingStopSuccessMessage>({
    type: ClientToBffType.RecordingStopSuccess,
    target,
    payload,
  });
}
