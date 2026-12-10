import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const componentMouseEnterMessageSchema = z.object({
  type: z.literal(ClientToBffType.ComponentMouseEnter),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
