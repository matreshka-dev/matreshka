import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

export const mapCenterChangePayloadSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  /** Высота над эллипсоидом WGS84, м (третий элемент `center` в Yandex Maps API v3). */
  altitude: z.number().optional(),
});

export const mapCenterChangeMessageSchema = z.object({
  type: z.literal(ClientToBffType.MapCenterChange),
  payload: mapCenterChangePayloadSchema,
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
