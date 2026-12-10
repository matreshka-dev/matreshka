import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { localFileDestroyMessageSchema } from "./local-file-destroy-message.schema";

export type LocalFileDestroyMessage = z.infer<
  typeof localFileDestroyMessageSchema
>;

export function createLocalFileDestroyMessage(
  target: string,
  payload: LocalFileDestroyMessage["payload"],
): LocalFileDestroyMessage {
  return pingable<LocalFileDestroyMessage>({
    type: BffToClientType.LocalFileDestroy,
    target,
    payload,
  });
}
