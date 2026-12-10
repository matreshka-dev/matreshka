import type { z } from "zod";
import { reliable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { contextInitMessageSchema } from "./context-init-message.schema";

export type ContextInitMessage = z.infer<typeof contextInitMessageSchema>;
export type ClientContextInitPayload = ContextInitMessage["payload"];

export function createContextInitMessage(
  target: string,
  payload: ClientContextInitPayload = {},
): ContextInitMessage {
  return reliable<ContextInitMessage>({
    type: ClientToBffType.ContextInit,
    target,
    payload,
  });
}
