import type { z } from "zod";
import type { sessionOpenMessageSchema } from "./session-open-message.schema";

export type SessionOpenMessage = z.infer<typeof sessionOpenMessageSchema>;
export type SessionOpenPayload = SessionOpenMessage["payload"];
