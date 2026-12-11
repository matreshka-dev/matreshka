import {
  type Message,
  type Reliable,
  type Targeted,
  reliable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { NestedItemBase } from "../../../../types/nested-item-base";

export type NestedItemsSyncMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.NestedItemsSync,
      {
        slot: string;
        order: string[];
        upserts: NestedItemBase[];
      }
    >
  >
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
