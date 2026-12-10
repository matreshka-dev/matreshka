import type { z } from "zod";
import { pingable } from "../message";
import type { actionCompletedMessageSchema } from "./action-completed-message.schema";
import { ClientToBffType } from "./client-to-bff-type";

/**
 * Подтверждение выполнения targeted action на клиенте (platform или component), без payload.
 */
export type ActionCompletedMessage = z.infer<
  typeof actionCompletedMessageSchema
>;

export function createActionCompletedMessage(
  target: string,
): ActionCompletedMessage {
  return pingable<ActionCompletedMessage>({
    type: ClientToBffType.ActionCompleted,
    target,
  });
}
