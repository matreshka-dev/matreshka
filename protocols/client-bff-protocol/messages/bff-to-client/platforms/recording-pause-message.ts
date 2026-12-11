import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { RecordingIdPayload } from "./recording-id-payload";

export type RecordingPauseMessage = Reliable<
  Targeted<Message<BffToClientType.RecordingPause, RecordingIdPayload>>
>;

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
