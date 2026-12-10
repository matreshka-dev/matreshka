import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { boardZoomChangeMessageSchema } from "./board-zoom-change-message.schema";

/**
 * Событие от клиента к BFF: изменился zoom доски.
 */
export type BoardZoomChangeMessage = z.infer<
  typeof boardZoomChangeMessageSchema
>;

export function createBoardZoomChangeMessage(
  target: string,
  payload: number,
): BoardZoomChangeMessage {
  return pingable<BoardZoomChangeMessage>({
    type: ClientToBffType.BoardZoomChange,
    target,
    payload,
    handlers: [],
  });
}
