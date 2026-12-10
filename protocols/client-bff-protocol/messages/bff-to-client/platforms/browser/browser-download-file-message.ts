import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { browserDownloadFileMessageSchema } from "./browser-download-file-message.schema";

export type BrowserDownloadFileMessage = z.infer<
  typeof browserDownloadFileMessageSchema
>;

export type BrowserDownloadFilePayload = BrowserDownloadFileMessage["payload"];

export function createBrowserDownloadFileMessage(
  target: string,
  payload: BrowserDownloadFilePayload,
): BrowserDownloadFileMessage {
  return pingable<BrowserDownloadFileMessage>({
    type: BffToClientType.BrowserDownloadFile,
    target,
    payload,
  });
}
