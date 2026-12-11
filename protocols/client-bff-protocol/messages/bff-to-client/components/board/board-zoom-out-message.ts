import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type BoardZoomOutMessage = Reliable<
  Targeted<Message<BffToClientType.BoardZoomOut, ComponentCommandActionPayload>>
>;

export function createBoardZoomOutMessage(
  target: string,
  payload: BoardZoomOutMessage["payload"],
): BoardZoomOutMessage {
  return pingable<BoardZoomOutMessage>({
    type: BffToClientType.BoardZoomOut,
    target,
    payload,
  });
}
