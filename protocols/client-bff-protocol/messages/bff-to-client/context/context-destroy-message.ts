import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type ContextDestroyMessage = Reliable<
  Targeted<Message<BffToClientType.ContextDestroy>>
>;

export function createContextDestroyMessage(
  target: string,
): ContextDestroyMessage {
  return pingable<ContextDestroyMessage>({
    type: BffToClientType.ContextDestroy,
    target,
  });
}
