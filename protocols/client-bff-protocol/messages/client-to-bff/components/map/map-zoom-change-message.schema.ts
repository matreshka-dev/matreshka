import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mapZoomChangeMessageSchema = z.object({
  type: z.literal(ClientToBffType.MapZoomChange),
  payload: z.number(),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
