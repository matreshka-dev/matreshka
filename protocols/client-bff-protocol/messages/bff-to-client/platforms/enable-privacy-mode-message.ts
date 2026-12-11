import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type EnablePrivacyModeMessage = Reliable<
  Targeted<Message<BffToClientType.EnablePrivacyMode>>
>;

export function createEnablePrivacyModeMessage(
  target: string,
): EnablePrivacyModeMessage {
  return pingable<EnablePrivacyModeMessage>({
    type: BffToClientType.EnablePrivacyMode,
    target,
  });
}
