import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { appStorageValueMessageSchema } from "./app-storage-value-message.schema";

export type AppStorageValueMessage = z.infer<
  typeof appStorageValueMessageSchema
>;

export type AppStorageValuePayload = AppStorageValueMessage["payload"];

export function createAppStorageValueMessage(
  payload: AppStorageValuePayload,
): AppStorageValueMessage {
  return pingable<AppStorageValueMessage>({
    type: BffToClientType.AppStorageValue,
    payload,
  });
}
