import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { localFileUploadMessageSchema } from "./local-file-upload-message.schema";

export type LocalFileUploadMessage = z.infer<
  typeof localFileUploadMessageSchema
>;

export type LocalFileUploadPayload = LocalFileUploadMessage["payload"];

export function createLocalFileUploadMessage(
  target: string,
  payload: LocalFileUploadPayload,
): LocalFileUploadMessage {
  return pingable<LocalFileUploadMessage>({
    type: BffToClientType.LocalFileUpload,
    target,
    payload,
  });
}
