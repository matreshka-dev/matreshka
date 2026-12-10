import type { z } from "zod";
import { reliable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { nestedItemsSyncMessageSchema } from "./nested-items-sync-message.schema";

export type NestedItemsSyncMessage = z.infer<
  typeof nestedItemsSyncMessageSchema
>;

export type NestedItemsSyncPayload = NestedItemsSyncMessage["payload"];

export function createNestedItemsSyncMessage(
  target: string,
  payload: NestedItemsSyncPayload,
): NestedItemsSyncMessage {
  return reliable<NestedItemsSyncMessage>({
    type: BffToClientType.NestedItemsSync,
    target,
    payload,
  });
}
