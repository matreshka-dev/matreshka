import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { cameraSwitchMessageSchema } from "./camera-switch-message.schema";

export type CameraSwitchMessage = z.infer<typeof cameraSwitchMessageSchema>;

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
