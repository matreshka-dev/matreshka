import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";

export const browserGetGeolocationMessageSchema = z.object({
  type: z.literal(BffToClientType.BrowserGetGeolocation),
  ...targetedShape,
  ...reliableShape,
});
