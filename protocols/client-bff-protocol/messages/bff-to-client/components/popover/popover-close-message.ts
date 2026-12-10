import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { popoverCloseMessageSchema } from "./popover-close-message.schema";

export type PopoverCloseMessage = z.infer<typeof popoverCloseMessageSchema>;

export function createPopoverCloseMessage(
  target: string,
  payload: PopoverCloseMessage["payload"],
): PopoverCloseMessage {
  return pingable<PopoverCloseMessage>({
    type: BffToClientType.PopoverClose,
    target,
    payload,
  });
}
