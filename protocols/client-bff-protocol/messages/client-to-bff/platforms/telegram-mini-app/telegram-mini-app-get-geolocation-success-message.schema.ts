import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const telegramMiniAppGetGeolocationSuccessPayloadSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  altitude: z.number().nullable(),
  course: z.number().nullable(),
  speed: z.number().nullable(),
  horizontal_accuracy: z.number().nullable(),
  vertical_accuracy: z.number().nullable(),
  course_accuracy: z.number().nullable(),
  speed_accuracy: z.number().nullable(),
});

export const telegramMiniAppGetGeolocationSuccessMessageSchema = z.object({
  type: z.literal(ClientToBffType.TelegramMiniAppGetGeolocationSuccess),
  payload: telegramMiniAppGetGeolocationSuccessPayloadSchema,
  ...targetedShape,
  ...reliableShape,
});
