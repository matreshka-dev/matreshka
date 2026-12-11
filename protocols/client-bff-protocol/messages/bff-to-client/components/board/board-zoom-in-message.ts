import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type BoardZoomInMessage = Reliable<
  Targeted<Message<BffToClientType.BoardZoomIn, ComponentCommandActionPayload>>
>;

export function createBoardZoomInMessage(
  target: string,
  payload: BoardZoomInMessage["payload"],
): BoardZoomInMessage {
  return pingable<BoardZoomInMessage>({
    type: BffToClientType.BoardZoomIn,
    target,
    payload,
  });
}
