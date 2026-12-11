import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileShareMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileShare,
      {
        url?: string;
        title?: string;
        text?: string;
      }
    >
  >
>;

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
