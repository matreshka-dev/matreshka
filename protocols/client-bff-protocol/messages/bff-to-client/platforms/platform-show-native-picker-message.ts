import type { z } from "zod";
import { pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";
import type { platformShowNativePickerMessageSchema } from "./platform-show-native-picker-message.schema";

export type PlatformShowNativePickerMessage = z.infer<
  typeof platformShowNativePickerMessageSchema
>;

export type PlatformShowNativePickerPayload =
  PlatformShowNativePickerMessage["payload"];

export type PlatformNativePickerInputType =
  PlatformShowNativePickerPayload["inputType"];

export function createPlatformShowNativePickerMessage(
  target: string,
  payload: PlatformShowNativePickerPayload,
): PlatformShowNativePickerMessage {
  return pingable<PlatformShowNativePickerMessage>({
    type: BffToClientType.PlatformShowNativePicker,
    target,
    payload,
  });
}
