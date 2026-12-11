import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type BoardSetCenterMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.BoardSetCenter,
      ComponentCommandActionPayload & {
        x: number;
        y: number;
      }
    >
  >
>;

export type BoardSetCenterPayload = BoardSetCenterMessage["payload"];

export function createBoardSetCenterMessage(
  target: string,
  payload: BoardSetCenterPayload,
): BoardSetCenterMessage {
  return pingable<BoardSetCenterMessage>({
    type: BffToClientType.BoardSetCenter,
    target,
    payload,
  });
}
