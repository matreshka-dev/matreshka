import { z } from "zod";
import { reliableShape, targetedShape } from "../message.schema";
import { ClientToBffType } from "./client-to-bff-type";

export const actionCompletedMessageSchema = z.object({
  type: z.literal(ClientToBffType.ActionCompleted),
  ...targetedShape,
  ...reliableShape,
});
