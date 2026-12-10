import type { z } from "zod";
import { pingable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { localFileUploadSuccessMessageSchema } from "./local-file-upload-success-message.schema";

export type LocalFileUploadSuccessMessage = z.infer<
  typeof localFileUploadSuccessMessageSchema
>;
export type LocalFileUploadSuccessPayload =
  LocalFileUploadSuccessMessage["payload"];

export function createLocalFileUploadSuccessMessage(
  target: string,
  payload: LocalFileUploadSuccessPayload,
): LocalFileUploadSuccessMessage {
  return pingable<LocalFileUploadSuccessMessage>({
    type: ClientToBffType.LocalFileUploadSuccess,
    target,
    payload,
  });
}
