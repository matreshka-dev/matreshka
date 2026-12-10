import type { z } from "zod";
import { reliable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { appPageMessageSchema } from "./app-page-message.schema";

export type AppPageMessage = z.infer<typeof appPageMessageSchema>;

export type AppPagePayload = AppPageMessage["payload"];

export function createAppPageMessage(payload: AppPagePayload): AppPageMessage {
  return reliable<AppPageMessage>({ type: BffToClientType.AppPage, payload });
}
