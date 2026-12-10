import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const boardZoomChangeMessageSchema = z.object({
  type: z.literal(ClientToBffType.BoardZoomChange),
  payload: z.number(),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
