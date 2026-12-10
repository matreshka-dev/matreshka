import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { browserShareMessageSchema } from "./browser-share-message.schema";

export type BrowserShareMessage = z.infer<typeof browserShareMessageSchema>;

export type BrowserSharePayload = BrowserShareMessage["payload"];

export function createBrowserShareMessage(
  target: string,
  payload: BrowserSharePayload,
): BrowserShareMessage {
  return pingable<BrowserShareMessage>({
    type: BffToClientType.BrowserShare,
    target,
    payload,
  });
}
