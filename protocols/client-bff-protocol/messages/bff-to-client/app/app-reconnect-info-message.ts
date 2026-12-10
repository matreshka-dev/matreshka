import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { appReconnectInfoMessageSchema } from "./app-reconnect-info-message.schema";

export type AppReconnectInfoMessage = z.infer<
  typeof appReconnectInfoMessageSchema
>;

export type AppReconnectInfoPayload = AppReconnectInfoMessage["payload"];

export function createAppReconnectInfoMessage(
  payload: AppReconnectInfoPayload,
): AppReconnectInfoMessage {
  return pingable<AppReconnectInfoMessage>({
    type: BffToClientType.AppReconnectInfo,
    payload,
  });
}
