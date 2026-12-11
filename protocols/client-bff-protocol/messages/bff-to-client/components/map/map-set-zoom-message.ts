import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type MapSetZoomMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MapSetZoom,
      ComponentCommandActionPayload & {
        zoom: number;
      }
    >
  >
>;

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
