import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileStopMessageSchema } from "./mobile-stop-message.schema";

export type MobileStopMessage = z.infer<typeof mobileStopMessageSchema>;

export function createMobileStopMessage(target: string): MobileStopMessage {
  return pingable<MobileStopMessage>({
    type: BffToClientType.MobileStop,
    target,
  });
}
