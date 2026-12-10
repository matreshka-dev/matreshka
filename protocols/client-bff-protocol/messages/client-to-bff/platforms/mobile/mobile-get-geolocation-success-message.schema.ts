import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mobileGetGeolocationSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.MobileGetGeolocationSuccess),
  payload: z.object({ latitude: z.number(), longitude: z.number() }),
  ...targetedShape,
  ...reliableShape,
});
