import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const componentHideMessageSchema = z.object({
  type: z.literal(ClientToBffType.ComponentHide),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
