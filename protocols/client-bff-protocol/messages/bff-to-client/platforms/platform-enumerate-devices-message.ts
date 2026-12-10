import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformEnumerateDevicesMessageSchema } from "./platform-enumerate-devices-message.schema";

export type PlatformEnumerateDevicesMessage = z.infer<
  typeof platformEnumerateDevicesMessageSchema
>;

export function createPlatformEnumerateDevicesMessage(
  target: string,
): PlatformEnumerateDevicesMessage {
  return pingable<PlatformEnumerateDevicesMessage>({
    type: BffToClientType.PlatformEnumerateDevices,
    target,
  });
}
