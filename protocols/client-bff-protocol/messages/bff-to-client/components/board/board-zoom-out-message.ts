import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { boardZoomOutMessageSchema } from "./board-zoom-out-message.schema";

export type BoardZoomOutMessage = z.infer<typeof boardZoomOutMessageSchema>;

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
