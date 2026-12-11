import { type Message, type Reliable, pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type AppStorageValueMessage = Reliable<
  Message<
    BffToClientType.AppStorageValue,
    {
      key: string;
      value?: string;
    }
  >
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
