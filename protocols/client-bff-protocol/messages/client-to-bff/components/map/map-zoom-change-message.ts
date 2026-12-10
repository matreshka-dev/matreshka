import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type { mapZoomChangeMessageSchema } from "./map-zoom-change-message.schema";

/**
 * Событие от клиента к BFF: изменился zoom карты.
 */
export type MapZoomChangeMessage = z.infer<typeof mapZoomChangeMessageSchema>;

export function createMapZoomChangeMessage(
  target: string,
  payload: number,
): MapZoomChangeMessage {
  return pingable<MapZoomChangeMessage>({
    type: ClientToBffType.MapZoomChange,
    target,
    payload,
    handlers: [],
  });
}
