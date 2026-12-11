import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { LocalFileIdPayload } from "./local-file-id-payload";

export type LocalFileDestroyMessage = Reliable<
  Targeted<Message<BffToClientType.LocalFileDestroy, LocalFileIdPayload>>
>;

export function createLocalFileDestroyMessage(
  target: string,
  payload: LocalFileDestroyMessage["payload"],
): LocalFileDestroyMessage {
  return pingable<LocalFileDestroyMessage>({
    type: BffToClientType.LocalFileDestroy,
    target,
    payload,
  });
}
