import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const componentClickMessageSchema = z.object({
  type: z.literal(ClientToBffType.ComponentClick),
  payload: z.object({}),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
