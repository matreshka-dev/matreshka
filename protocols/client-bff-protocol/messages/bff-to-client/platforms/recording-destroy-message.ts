import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { recordingDestroyMessageSchema } from "./recording-destroy-message.schema";

export type RecordingDestroyMessage = z.infer<
  typeof recordingDestroyMessageSchema
>;

export function createRecordingDestroyMessage(
  target: string,
  payload: RecordingDestroyMessage["payload"],
): RecordingDestroyMessage {
  return pingable<RecordingDestroyMessage>({
    type: BffToClientType.RecordingDestroy,
    target,
    payload,
  });
}
