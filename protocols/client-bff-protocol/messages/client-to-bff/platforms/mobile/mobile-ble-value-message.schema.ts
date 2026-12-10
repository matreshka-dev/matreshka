import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mobileBleValueMessageSchema = z.object({
  type: z.literal(ClientToBffType.MobileBleValue),
  payload: z.object({ value: z.number() }),
  ...targetedShape,
  ...reliableShape,
});
