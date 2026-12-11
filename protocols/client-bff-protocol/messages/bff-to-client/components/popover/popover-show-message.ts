import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { PopoverConfig } from "../../../../types/popover-config";

export type PopoverShowMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.PopoverShow,
      {
        source: string;
        anchor?: string;
        popover: PopoverConfig;
      }
    >
  >
>;

export type PopoverShowPayload = PopoverShowMessage["payload"];

export function createPopoverShowMessage(
  target: string,
  payload: PopoverShowPayload,
): PopoverShowMessage {
  return pingable<PopoverShowMessage>({
    type: BffToClientType.PopoverShow,
    target,
    payload,
  });
}
