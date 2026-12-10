import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { dialogCloseMessageSchema } from "./dialog-close-message.schema";

export type DialogCloseMessage = z.infer<typeof dialogCloseMessageSchema>;

export function createDialogCloseMessage(
  target: string,
  payload: DialogCloseMessage["payload"],
): DialogCloseMessage {
  return pingable<DialogCloseMessage>({
    type: BffToClientType.DialogClose,
    target,
    payload,
  });
}
