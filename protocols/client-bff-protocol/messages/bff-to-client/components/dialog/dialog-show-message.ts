import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { dialogShowMessageSchema } from "./dialog-show-message.schema";

export type DialogShowMessage = z.infer<typeof dialogShowMessageSchema>;

export function createDialogShowMessage(
  target: string,
  payload: DialogShowMessage["payload"],
): DialogShowMessage {
  return pingable<DialogShowMessage>({
    type: BffToClientType.DialogShow,
    target,
    payload,
  });
}
