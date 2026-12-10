import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mapSetCenterMessageSchema } from "./map-set-center-message.schema";

export type MapSetCenterMessage = z.infer<typeof mapSetCenterMessageSchema>;

export type MapSetCenterPayload = MapSetCenterMessage["payload"];

export function createMapSetCenterMessage(
  target: string,
  payload: MapSetCenterPayload,
): MapSetCenterMessage {
  return pingable<MapSetCenterMessage>({
    type: BffToClientType.MapSetCenter,
    target,
    payload,
  });
}
