import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mapZoomOutMessageSchema } from "./map-zoom-out-message.schema";

export type MapZoomOutMessage = z.infer<typeof mapZoomOutMessageSchema>;

export function createMapZoomOutMessage(
  target: string,
  payload: MapZoomOutMessage["payload"],
): MapZoomOutMessage {
  return pingable<MapZoomOutMessage>({
    type: BffToClientType.MapZoomOut,
    target,
    payload,
  });
}
