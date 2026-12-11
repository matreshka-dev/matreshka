import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type PlatformShowNativePickerMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PlatformShowNativePicker,
      {
        component_id: string;
        inputType: "color" | "date" | "time" | "datetime-local";
        ref: string;
      }
    >
  >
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
