import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mobileBleConnectMessageSchema = z.object({
  type: z.literal(ClientToBffType.MobileBleConnect),
  ...targetedShape,
  ...reliableShape,
});
