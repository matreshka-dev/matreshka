import {
  type Message,
  type Reliable,
  type Targeted,
  reliable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ForEachSyncComponentsPayload } from "../../../../types/for-each-config";

export type ForEachSyncComponentsMessage = Reliable<
  Targeted<
    Message<BffToClientType.ForEachSyncComponents, ForEachSyncComponentsPayload>
  >
>;

export type {
  ForEachSyncComponentsPayload,
  ForEachSyncedItem,
} from "../../../../types/for-each-config";

export function createForEachSyncComponentsMessage(
  target: string,
  payload: ForEachSyncComponentsMessage["payload"],
): ForEachSyncComponentsMessage {
  return reliable<ForEachSyncComponentsMessage>({
    type: BffToClientType.ForEachSyncComponents,
    target,
    payload,
  });
}
