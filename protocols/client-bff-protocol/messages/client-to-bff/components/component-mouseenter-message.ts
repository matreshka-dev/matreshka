import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentMouseEnterMessageSchema } from "./component-mouseenter-message.schema";

export type ComponentMouseEnterMessage = z.infer<
  typeof componentMouseEnterMessageSchema
>;

export function createComponentMouseEnterMessage(
  target: string,
): ComponentMouseEnterMessage {
  return pingable<ComponentMouseEnterMessage>({
    type: ClientToBffType.ComponentMouseEnter,
    target,
    handlers: [],
  });
}
