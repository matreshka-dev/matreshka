import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mobileBleReceiveMessageSchema = z.object({
  type: z.literal(ClientToBffType.MobileBleReceive),
  payload: z.unknown(),
  ...targetedShape,
  ...reliableShape,
});
