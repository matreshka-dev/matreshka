import type { z } from "zod";
import type { ClientState } from "../../../types/client-state";
import { reliable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type { appClientStateMessageSchema } from "./app-client-state-message.schema";

export type AppClientStateMessage = z.infer<typeof appClientStateMessageSchema>;

export function createAppClientStateMessage(
  payload: ClientState,
): AppClientStateMessage {
  return reliable<AppClientStateMessage>({
    type: ClientToBffType.AppClientState,
    payload,
  });
}
