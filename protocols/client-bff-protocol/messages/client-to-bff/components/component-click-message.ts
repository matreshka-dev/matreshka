import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentClickMessageSchema } from "./component-click-message.schema";

export type ComponentClickMessage = z.infer<typeof componentClickMessageSchema>;

export function createComponentClickMessage(
  target: string,
): ComponentClickMessage {
  return pingable<ComponentClickMessage>({
    type: ClientToBffType.ComponentClick,
    target,
    payload: {},
    handlers: [],
  });
}
