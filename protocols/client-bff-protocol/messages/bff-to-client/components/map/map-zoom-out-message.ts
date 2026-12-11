import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type MapZoomOutMessage = Reliable<
  Targeted<Message<BffToClientType.MapZoomOut, ComponentCommandActionPayload>>
>;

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
