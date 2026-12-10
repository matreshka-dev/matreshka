import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileDownloadCsvContentMessageSchema } from "./mobile-download-csv-content-message.schema";

export type MobileDownloadCsvContentMessage = z.infer<
  typeof mobileDownloadCsvContentMessageSchema
>;

export type MobileDownloadCsvContentPayload =
  MobileDownloadCsvContentMessage["payload"];

export function createMobileDownloadCsvContentMessage(
  target: string,
  payload: MobileDownloadCsvContentPayload,
): MobileDownloadCsvContentMessage {
  return pingable<MobileDownloadCsvContentMessage>({
    type: BffToClientType.MobileDownloadCsvContent,
    target,
    payload,
  });
}
