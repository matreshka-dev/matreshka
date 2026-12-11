import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type PlatformEnumerateDevicesMessage = Reliable<
  Targeted<Message<BffToClientType.PlatformEnumerateDevices>>
>;

export function createPlatformEnumerateDevicesMessage(
  target: string,
): PlatformEnumerateDevicesMessage {
  return pingable<PlatformEnumerateDevicesMessage>({
    type: BffToClientType.PlatformEnumerateDevices,
    target,
  });
}
