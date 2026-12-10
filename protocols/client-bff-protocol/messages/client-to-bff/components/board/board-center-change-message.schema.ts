import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const boardCenterChangeMessageSchema = z.object({
  type: z.literal(ClientToBffType.BoardCenterChange),
  payload: z.strictObject({ x: z.number(), y: z.number() }),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
