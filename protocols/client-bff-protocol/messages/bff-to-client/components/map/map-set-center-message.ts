import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

import type { ComponentCommandActionPayload } from "../../component-command-message";

export type MapSetCenterMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MapSetCenter,
      ComponentCommandActionPayload & {
        latitude: number;
        longitude: number;
        altitude?: number;
      }
    >
  >
>;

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
