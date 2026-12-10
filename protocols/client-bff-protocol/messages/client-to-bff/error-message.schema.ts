import { z } from "zod";
import { handlersShape, reliableShape, targetedShape } from "../message.schema";
import { ClientToBffType } from "./client-to-bff-type";

export const errorMessagePayloadSchema = z.object({ message: z.string() });

export const errorMessageSchema = z.object({
  type: z.literal(ClientToBffType.Error),
  payload: errorMessagePayloadSchema,
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
