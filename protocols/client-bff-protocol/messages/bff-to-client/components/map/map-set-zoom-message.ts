import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mapSetZoomMessageSchema } from "./map-set-zoom-message.schema";

export type MapSetZoomMessage = z.infer<typeof mapSetZoomMessageSchema>;

export type MapSetZoomPayload = MapSetZoomMessage["payload"];

export function createMapSetZoomMessage(
  target: string,
  payload: MapSetZoomPayload,
): MapSetZoomMessage {
  return pingable<MapSetZoomMessage>({
    type: BffToClientType.MapSetZoom,
    target,
    payload,
  });
}
