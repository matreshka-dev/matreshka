import type { z } from "zod";
import { reliable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { contextInitMessageSchema } from "./context-init-message.schema";

export type ContextInitMessage = z.infer<typeof contextInitMessageSchema>;

export function createContextInitMessage(
  target: string,
  payload: ContextInitMessage["payload"],
): ContextInitMessage {
  return reliable<ContextInitMessage>({
    type: BffToClientType.ContextInit,
    target,
    payload,
  });
}
