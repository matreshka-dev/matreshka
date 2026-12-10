import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentLeaveMessageSchema } from "./component-leave-message.schema";

export type ComponentLeaveMessage = z.infer<typeof componentLeaveMessageSchema>;

export function createComponentLeaveMessage(
  target: string,
): ComponentLeaveMessage {
  return pingable<ComponentLeaveMessage>({
    type: ClientToBffType.ComponentLeave,
    target,
    handlers: [],
  });
}
