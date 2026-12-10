import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { localFileUploadAbortMessageSchema } from "./local-file-upload-abort-message.schema";

export type LocalFileUploadAbortMessage = z.infer<
  typeof localFileUploadAbortMessageSchema
>;

export function createLocalFileUploadAbortMessage(
  target: string,
): LocalFileUploadAbortMessage {
  return pingable<LocalFileUploadAbortMessage>({
    type: BffToClientType.LocalFileUploadAbort,
    target,
  });
}
