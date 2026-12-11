import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type DisablePrivacyModeMessage = Reliable<
  Targeted<Message<BffToClientType.DisablePrivacyMode>>
>;

export function createDisablePrivacyModeMessage(
  target: string,
): DisablePrivacyModeMessage {
  return pingable<DisablePrivacyModeMessage>({
    type: BffToClientType.DisablePrivacyMode,
    target,
  });
}
