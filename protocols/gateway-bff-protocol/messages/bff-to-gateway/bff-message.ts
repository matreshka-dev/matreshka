import type { z } from "zod";
import type { bffMessageSchema } from "./bff-message.schema";

export type BffMessage = z.infer<typeof bffMessageSchema>;
export type BffMessagePayload = BffMessage["payload"];
