import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { boardZoomInMessageSchema } from "./board-zoom-in-message.schema";

export type BoardZoomInMessage = z.infer<typeof boardZoomInMessageSchema>;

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
