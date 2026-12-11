import {
  type Message,
  type Reliable,
  type Targeted,
  reliable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type ContextInitMessage = Reliable<
  Targeted<Message<BffToClientType.ContextInit, Record<string, unknown>>>
>;

export function createContextInitMessage(
  target: string,
  payload: ContextInitMessage["payload"],
): ContextInitMessage {
  return reliable<ContextInitMessage>({
    type: BffToClientType.ContextInit,
    target,
    payload,
  });
}
