import type { z } from "zod";
import { pingable } from "../message";
import { ClientToBffType } from "./client-to-bff-type";
import type { errorMessageSchema } from "./error-message.schema";

/**
 * Ошибка по target (компонент, платформа и т.д.); для компонентов `eventType` = error.
 */
export type ErrorMessage = z.infer<typeof errorMessageSchema>;
export type ErrorMessagePayload = ErrorMessage["payload"];

export function createErrorMessage(
  target: string,
  payload: ErrorMessagePayload,
): ErrorMessage {
  return pingable<ErrorMessage>({
    type: ClientToBffType.Error,
    target,
    payload,
    handlers: [],
  });
}
