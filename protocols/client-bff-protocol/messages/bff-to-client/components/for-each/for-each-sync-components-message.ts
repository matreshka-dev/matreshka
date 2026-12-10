import type { z } from "zod";
import { reliable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { forEachSyncComponentsMessageSchema } from "./for-each-sync-components-message.schema";

export type ForEachSyncComponentsMessage = z.infer<
  typeof forEachSyncComponentsMessageSchema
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
