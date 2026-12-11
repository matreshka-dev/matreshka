import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { ServerComponentInteraction } from "../../../types/server-component-interaction";

export type RecordingCreateMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.RecordingCreate,
      {
        recordingId: string;
        streamIds: string[];
        mimeType?: string;
        interactions: Record<string, ServerComponentInteraction[]>;
      }
    >
  >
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
