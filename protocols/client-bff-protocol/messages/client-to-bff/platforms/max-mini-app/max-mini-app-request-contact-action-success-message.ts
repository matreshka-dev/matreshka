import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { maxMiniAppRequestContactActionSuccessMessageSchema } from "./max-mini-app-request-contact-action-success-message.schema";

export type MaxMiniAppRequestContactActionSuccessMessage = z.infer<
  typeof maxMiniAppRequestContactActionSuccessMessageSchema
>;

export function createMaxMiniAppRequestContactActionSuccessMessage(
  target: string,
  payload: MaxMiniAppRequestContactActionSuccessMessage["payload"],
): MaxMiniAppRequestContactActionSuccessMessage {
  return pingable<MaxMiniAppRequestContactActionSuccessMessage>({
    type: ClientToBffType.MaxMiniAppRequestContactActionSuccess,
    target,
    payload,
  });
}
