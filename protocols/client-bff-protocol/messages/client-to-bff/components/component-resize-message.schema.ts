import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";
import { componentScrollPayloadSchema } from "./component-scroll-message.schema";

export const componentResizeMessageSchema = z.object({
  type: z.literal(ClientToBffType.ComponentResize),
  payload: componentScrollPayloadSchema,
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
