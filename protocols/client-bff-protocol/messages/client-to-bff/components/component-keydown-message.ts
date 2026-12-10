import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { componentKeyDownMessageSchema } from "./component-keydown-message.schema";

export type ComponentKeyDownMessage = z.infer<
  typeof componentKeyDownMessageSchema
>;

export function createComponentKeyDownMessage(
  target: string,
  payload: { key: string },
): ComponentKeyDownMessage {
  return pingable<ComponentKeyDownMessage>({
    type: ClientToBffType.ComponentKeyDown,
    target,
    payload,
    handlers: [],
  });
}
