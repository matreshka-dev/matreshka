import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { boardSetCenterMessageSchema } from "./board-set-center-message.schema";

export type BoardSetCenterMessage = z.infer<typeof boardSetCenterMessageSchema>;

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
