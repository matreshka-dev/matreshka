import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../component-command-message";

export type ComponentScrollToMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.ComponentScrollTo,
      ComponentCommandActionPayload & {
        value: number;
        smooth?: boolean;
      }
    >
  >
>;

export type ComponentScrollToPayload = ComponentScrollToMessage["payload"];

export function createComponentScrollToMessage(
  target: string,
  payload: ComponentScrollToPayload,
): ComponentScrollToMessage {
  return pingable<ComponentScrollToMessage>({
    type: BffToClientType.ComponentScrollTo,
    target,
    payload,
  });
}
