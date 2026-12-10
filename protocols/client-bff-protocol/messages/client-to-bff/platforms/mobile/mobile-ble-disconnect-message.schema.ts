import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mobileBleDisconnectMessageSchema = z.object({
  type: z.literal(ClientToBffType.MobileBleDisconnect),
  payload: z.object({}),
  ...targetedShape,
  ...reliableShape,
});
