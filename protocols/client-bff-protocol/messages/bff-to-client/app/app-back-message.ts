import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { appBackMessageSchema } from "./app-back-message.schema";

export type AppBackMessage = z.infer<typeof appBackMessageSchema>;

export function createAppBackMessage(): AppBackMessage {
  return pingable<AppBackMessage>({ type: BffToClientType.AppBack });
}
