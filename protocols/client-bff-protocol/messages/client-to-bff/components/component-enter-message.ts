import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentEnterMessageSchema } from "./component-enter-message.schema";

export type ComponentEnterMessage = z.infer<typeof componentEnterMessageSchema>;

export function createComponentEnterMessage(
  target: string,
): ComponentEnterMessage {
  return pingable<ComponentEnterMessage>({
    type: ClientToBffType.ComponentEnter,
    target,
    handlers: [],
  });
}
