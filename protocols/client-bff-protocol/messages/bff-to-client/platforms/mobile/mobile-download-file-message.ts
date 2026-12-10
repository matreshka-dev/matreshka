import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileDownloadFileMessageSchema } from "./mobile-download-file-message.schema";

export type MobileDownloadFileMessage = z.infer<
  typeof mobileDownloadFileMessageSchema
>;

export type MobileDownloadFilePayload = MobileDownloadFileMessage["payload"];

export function createMobileDownloadFileMessage(
  target: string,
  payload: MobileDownloadFilePayload,
): MobileDownloadFileMessage {
  return pingable<MobileDownloadFileMessage>({
    type: BffToClientType.MobileDownloadFile,
    target,
    payload,
  });
}
