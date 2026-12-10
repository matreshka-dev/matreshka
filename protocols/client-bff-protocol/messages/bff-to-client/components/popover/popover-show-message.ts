import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { popoverShowMessageSchema } from "./popover-show-message.schema";

export type PopoverShowMessage = z.infer<typeof popoverShowMessageSchema>;

export type PopoverShowPayload = PopoverShowMessage["payload"];

export function createPopoverShowMessage(
  target: string,
  payload: PopoverShowPayload,
): PopoverShowMessage {
  return pingable<PopoverShowMessage>({
    type: BffToClientType.PopoverShow,
    target,
    payload,
  });
}
