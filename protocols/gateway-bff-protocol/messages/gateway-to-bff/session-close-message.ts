import type { z } from "zod";
import type { sessionCloseMessageSchema } from "./session-close-message.schema";

export type SessionCloseMessage = z.infer<typeof sessionCloseMessageSchema>;
export type SessionClosePayload = SessionCloseMessage["payload"];
