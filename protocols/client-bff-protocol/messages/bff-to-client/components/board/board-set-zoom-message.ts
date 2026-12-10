import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { boardSetZoomMessageSchema } from "./board-set-zoom-message.schema";

export type BoardSetZoomMessage = z.infer<typeof boardSetZoomMessageSchema>;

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
