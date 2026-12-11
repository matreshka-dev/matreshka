import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { RecordingIdPayload } from "./recording-id-payload";

export type RecordingResumeMessage = Reliable<
  Targeted<Message<BffToClientType.RecordingResume, RecordingIdPayload>>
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
