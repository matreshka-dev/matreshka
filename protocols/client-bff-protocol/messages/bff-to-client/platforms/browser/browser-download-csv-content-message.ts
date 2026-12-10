import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { browserDownloadCsvContentMessageSchema } from "./browser-download-csv-content-message.schema";

export type BrowserDownloadCsvContentMessage = z.infer<
  typeof browserDownloadCsvContentMessageSchema
>;

export type BrowserDownloadCsvContentPayload =
  BrowserDownloadCsvContentMessage["payload"];

export function createBrowserDownloadCsvContentMessage(
  target: string,
  payload: BrowserDownloadCsvContentPayload,
): BrowserDownloadCsvContentMessage {
  return pingable<BrowserDownloadCsvContentMessage>({
    type: BffToClientType.BrowserDownloadCsvContent,
    target,
    payload,
  });
}
