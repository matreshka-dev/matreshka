import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const browserGetGeolocationSuccessPayloadSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
});

export const browserGetGeolocationSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.BrowserGetGeolocationSuccess),
  payload: browserGetGeolocationSuccessPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
