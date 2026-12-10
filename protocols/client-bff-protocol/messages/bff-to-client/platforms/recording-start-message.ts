import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { recordingStartMessageSchema } from "./recording-start-message.schema";

export type RecordingStartMessage = z.infer<typeof recordingStartMessageSchema>;

export function createRecordingStartMessage(
  target: string,
  payload: RecordingStartMessage["payload"],
): RecordingStartMessage {
  return pingable<RecordingStartMessage>({
    type: BffToClientType.RecordingStart,
    target,
    payload,
  });
}
