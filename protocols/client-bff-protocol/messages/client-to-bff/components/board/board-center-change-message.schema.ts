import { z } from "zod";
import type { BoardPoint } from "../../../../types/board-config";
import {
  handlersShape,
  reliableShape,
  targetedShape,
  typed,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const boardCenterChangeMessageSchema = z.object({
  type: z.literal(ClientToBffType.BoardCenterChange),
  payload: typed<BoardPoint>(),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
