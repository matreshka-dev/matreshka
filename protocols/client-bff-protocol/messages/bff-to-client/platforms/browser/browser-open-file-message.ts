import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { browserOpenFileMessageSchema } from "./browser-open-file-message.schema";

export type BrowserOpenFileMessage = z.infer<
  typeof browserOpenFileMessageSchema
>;

export type BrowserOpenFilePayload = BrowserOpenFileMessage["payload"];

export function createBrowserOpenFileMessage(
  target: string,
  payload: BrowserOpenFilePayload,
): BrowserOpenFileMessage {
  return pingable<BrowserOpenFileMessage>({
    type: BffToClientType.BrowserOpenFile,
    target,
    payload,
  });
}
