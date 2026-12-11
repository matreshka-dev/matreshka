import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type BoardSetZoomMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.BoardSetZoom,
      ComponentCommandActionPayload & {
        zoom: number;
      }
    >
  >
>;

export type BoardSetZoomPayload = BoardSetZoomMessage["payload"];

export function createBoardSetZoomMessage(
  target: string,
  payload: BoardSetZoomPayload,
): BoardSetZoomMessage {
  return pingable<BoardSetZoomMessage>({
    type: BffToClientType.BoardSetZoom,
    target,
    payload,
  });
}
