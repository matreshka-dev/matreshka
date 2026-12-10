import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const componentKeyDownMessageSchema = z.object({
  type: z.literal(ClientToBffType.ComponentKeyDown),
  payload: z.object({ key: z.string() }),
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
