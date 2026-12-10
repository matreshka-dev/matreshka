import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { maxMiniAppRequestContactMessageSchema } from "./max-mini-app-request-contact-message.schema";

export type MaxMiniAppRequestContactMessage = z.infer<
  typeof maxMiniAppRequestContactMessageSchema
>;

export function createMaxMiniAppRequestContactMessage(
  target: string,
): MaxMiniAppRequestContactMessage {
  return pingable<MaxMiniAppRequestContactMessage>({
    type: BffToClientType.MaxMiniAppRequestContact,
    target,
  });
}
