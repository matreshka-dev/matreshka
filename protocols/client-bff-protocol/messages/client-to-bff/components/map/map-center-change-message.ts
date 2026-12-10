import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mapCenterChangeMessageSchema } from "./map-center-change-message.schema";

/**
 * Событие от клиента к BFF: изменился центр карты.
 */
export type MapCenterChangeMessage = z.infer<
  typeof mapCenterChangeMessageSchema
>;
export type MapCenterChangePayload = MapCenterChangeMessage["payload"];

export function createMapCenterChangeMessage(
  target: string,
  payload: MapCenterChangePayload,
): MapCenterChangeMessage {
  return pingable<MapCenterChangeMessage>({
    type: ClientToBffType.MapCenterChange,
    target,
    payload,
    handlers: [],
  });
}
