import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { contextDestroyMessageSchema } from "./context-destroy-message.schema";

export type ContextDestroyMessage = z.infer<typeof contextDestroyMessageSchema>;

export function createContextDestroyMessage(
  target: string,
): ContextDestroyMessage {
  return pingable<ContextDestroyMessage>({
    type: BffToClientType.ContextDestroy,
    target,
  });
}
