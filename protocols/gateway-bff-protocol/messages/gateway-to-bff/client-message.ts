import type { z } from "zod";
import type { clientMessageSchema } from "./client-message.schema";

export type ClientMessage = z.infer<typeof clientMessageSchema>;
export type ClientMessagePayload = ClientMessage["payload"];
