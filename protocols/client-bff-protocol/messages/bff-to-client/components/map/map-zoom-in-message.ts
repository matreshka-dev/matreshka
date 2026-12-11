import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type MapZoomInMessage = Reliable<
  Targeted<Message<BffToClientType.MapZoomIn, ComponentCommandActionPayload>>
>;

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
