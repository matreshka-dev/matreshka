import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mapZoomInMessageSchema } from "./map-zoom-in-message.schema";

export type MapZoomInMessage = z.infer<typeof mapZoomInMessageSchema>;

export function createMapZoomInMessage(
  target: string,
  payload: MapZoomInMessage["payload"],
): MapZoomInMessage {
  return pingable<MapZoomInMessage>({
    type: BffToClientType.MapZoomIn,
    target,
    payload,
  });
}
