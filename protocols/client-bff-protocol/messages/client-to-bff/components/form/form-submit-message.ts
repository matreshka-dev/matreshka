import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { formSubmitMessageSchema } from "./form-submit-message.schema";

export type FormSubmitMessage = z.infer<typeof formSubmitMessageSchema>;

export function createFormSubmitMessage(target: string): FormSubmitMessage {
  return pingable<FormSubmitMessage>({
    type: ClientToBffType.FormSubmit,
    target,
    handlers: [],
  });
}
