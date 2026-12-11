import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileRequestBleScanMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileRequestBleScan,
      {
        services?: (number | string)[];
        name?: string;
        namePrefix?: string;
      }
    >
  >
>;

export type MobileRequestBleScanPayload =
  MobileRequestBleScanMessage["payload"];

export function createMobileRequestBleScanMessage(
  target: string,
  payload: MobileRequestBleScanPayload,
): MobileRequestBleScanMessage {
  return pingable<MobileRequestBleScanMessage>({
    type: BffToClientType.MobileRequestBleScan,
    target,
    payload,
  });
}
