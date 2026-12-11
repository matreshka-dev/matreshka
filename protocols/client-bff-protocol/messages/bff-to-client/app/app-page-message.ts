import { type Message, type Reliable, reliable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";

import type { PageConfig } from "../../../types/page-config";

export type AppPageMessage = Reliable<
  Message<BffToClientType.AppPage, PageConfig>
>;

export type AppPagePayload = AppPageMessage["payload"];

export function createAppPageMessage(payload: AppPagePayload): AppPageMessage {
  return reliable<AppPageMessage>({ type: BffToClientType.AppPage, payload });
}
