import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { appReloadMessageSchema } from "./app-reload-message.schema";

export type AppReloadMessage = z.infer<typeof appReloadMessageSchema>;

export function createAppReloadMessage(): AppReloadMessage {
  return pingable<AppReloadMessage>({ type: BffToClientType.AppReload });
}
