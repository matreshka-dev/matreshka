import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { localFileUploadProgressMessageSchema } from "./local-file-upload-progress-message.schema";

export type LocalFileUploadProgressMessage = z.infer<
  typeof localFileUploadProgressMessageSchema
>;
export type LocalFileUploadProgressPayload =
  LocalFileUploadProgressMessage["payload"];

export function createLocalFileUploadProgressMessage(
  target: string,
  payload: LocalFileUploadProgressPayload,
): LocalFileUploadProgressMessage {
  return pingable<LocalFileUploadProgressMessage>({
    type: ClientToBffType.LocalFileUploadProgress,
    target,
    payload,
  });
}
