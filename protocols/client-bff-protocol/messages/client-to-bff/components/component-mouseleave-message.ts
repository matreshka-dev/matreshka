import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentMouseLeaveMessageSchema } from "./component-mouseleave-message.schema";

export type ComponentMouseLeaveMessage = z.infer<
  typeof componentMouseLeaveMessageSchema
>;

export function createComponentMouseLeaveMessage(
  target: string,
): ComponentMouseLeaveMessage {
  return pingable<ComponentMouseLeaveMessage>({
    type: ClientToBffType.ComponentMouseLeave,
    target,
    handlers: [],
  });
}
