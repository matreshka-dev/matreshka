import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const componentMouseLeaveMessageSchema = z.object({
  type: z.literal(ClientToBffType.ComponentMouseLeave),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
