import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { componentScrollToMessageSchema } from "./component-scroll-to-message.schema";

export type ComponentScrollToMessage = z.infer<
  typeof componentScrollToMessageSchema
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
