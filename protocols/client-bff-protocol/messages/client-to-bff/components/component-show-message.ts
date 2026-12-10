import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentShowMessageSchema } from "./component-show-message.schema";

export type ComponentShowMessage = z.infer<typeof componentShowMessageSchema>;

export function createComponentShowMessage(
  target: string,
): ComponentShowMessage {
  return pingable<ComponentShowMessage>({
    type: ClientToBffType.ComponentShow,
    target,
    handlers: [],
  });
}
