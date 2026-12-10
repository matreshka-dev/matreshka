import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const mobileShareMessageSchema = z.object({
  type: z.literal(BffToClientType.MobileShare),
  payload: z.object({
    url: z.string().optional(),
    title: z.string().optional(),
    text: z.string().optional(),
  }),
  ...targetedShape,
  ...reliableShape,
});
