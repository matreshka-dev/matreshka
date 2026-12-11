import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { RecordingIdPayload } from "./recording-id-payload";

export type RecordingDestroyMessage = Reliable<
  Targeted<Message<BffToClientType.RecordingDestroy, RecordingIdPayload>>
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
