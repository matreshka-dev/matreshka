import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { RecordingIdPayload } from "./recording-id-payload";

export type RecordingStartMessage = Reliable<
  Targeted<Message<BffToClientType.RecordingStart, RecordingIdPayload>>
>;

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
