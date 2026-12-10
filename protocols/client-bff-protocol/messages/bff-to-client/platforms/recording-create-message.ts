import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { recordingCreateMessageSchema } from "./recording-create-message.schema";

export type RecordingCreateMessage = z.infer<
  typeof recordingCreateMessageSchema
>;

export type RecordingCreatePayload = RecordingCreateMessage["payload"];

export function createRecordingCreateMessage(
  target: string,
  payload: RecordingCreatePayload,
): RecordingCreateMessage {
  return pingable<RecordingCreateMessage>({
    type: BffToClientType.RecordingCreate,
    target,
    payload,
  });
}
