import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { RecordingIdPayload } from "./recording-id-payload";

export type RecordingStopMessage = Reliable<
  Targeted<Message<BffToClientType.RecordingStop, RecordingIdPayload>>
>;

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
