import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { appNavigateMessageSchema } from "./app-navigate-message.schema";

export type AppNavigateMessage = z.infer<typeof appNavigateMessageSchema>;

export type AppNavigatePayload = AppNavigateMessage["payload"];

export function createAppNavigateMessage(
  payload: AppNavigatePayload,
): AppNavigateMessage {
  return pingable<AppNavigateMessage>({
    type: BffToClientType.AppNavigate,
    payload,
  });
}
