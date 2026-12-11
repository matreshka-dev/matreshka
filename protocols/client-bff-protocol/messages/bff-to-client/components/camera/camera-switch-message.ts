import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type CameraSwitchMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.CameraSwitch,
      ComponentCommandActionPayload & {
        deviceId: string;
      }
    >
  >
>;

export type CameraSwitchPayload = CameraSwitchMessage["payload"];

export function createCameraSwitchMessage(
  target: string,
  payload: CameraSwitchPayload,
): CameraSwitchMessage {
  return pingable<CameraSwitchMessage>({
    type: BffToClientType.CameraSwitch,
    target,
    payload,
  });
}
