import type { z } from "zod";
import type { connectedMessageSchema } from "./connected-message.schema";

export type ConnectedMessage = z.infer<typeof connectedMessageSchema>;
export type ConnectedPayload = ConnectedMessage["payload"];
