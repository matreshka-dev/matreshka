import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileDisconnectMessageSchema } from "./mobile-disconnect-message.schema";

export type MobileDisconnectMessage = z.infer<
  typeof mobileDisconnectMessageSchema
>;

export type MobileDisconnectPayload = MobileDisconnectMessage["payload"];

export function createMobileDisconnectMessage(
  target: string,
  payload: MobileDisconnectPayload,
): MobileDisconnectMessage {
  return pingable<MobileDisconnectMessage>({
    type: BffToClientType.MobileDisconnect,
    target,
    payload,
  });
}
