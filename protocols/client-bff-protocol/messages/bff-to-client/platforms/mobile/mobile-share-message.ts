import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileShareMessageSchema } from "./mobile-share-message.schema";

export type MobileShareMessage = z.infer<typeof mobileShareMessageSchema>;

export type MobileSharePayload = MobileShareMessage["payload"];

export function createMobileShareMessage(
  target: string,
  payload: MobileSharePayload,
): MobileShareMessage {
  return pingable<MobileShareMessage>({
    type: BffToClientType.MobileShare,
    target,
    payload,
  });
}
