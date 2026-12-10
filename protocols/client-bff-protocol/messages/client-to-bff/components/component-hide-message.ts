import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentHideMessageSchema } from "./component-hide-message.schema";

export type ComponentHideMessage = z.infer<typeof componentHideMessageSchema>;

export function createComponentHideMessage(
  target: string,
): ComponentHideMessage {
  return pingable<ComponentHideMessage>({
    type: ClientToBffType.ComponentHide,
    target,
    handlers: [],
  });
}
