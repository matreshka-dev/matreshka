import type { z } from "zod";
import type { BoardPoint } from "../../../../types/board-config";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { boardCenterChangeMessageSchema } from "./board-center-change-message.schema";

/**
 * Событие от клиента к BFF: изменился центр вида доски.
 */
export type BoardCenterChangeMessage = z.infer<
  typeof boardCenterChangeMessageSchema
>;

export function createBoardCenterChangeMessage(
  target: string,
  payload: BoardPoint,
): BoardCenterChangeMessage {
  return pingable<BoardCenterChangeMessage>({
    type: ClientToBffType.BoardCenterChange,
    target,
    payload,
    handlers: [],
  });
}
