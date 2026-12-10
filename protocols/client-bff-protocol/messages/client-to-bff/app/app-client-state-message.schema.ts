import { z } from "zod";
import type { ClientState } from "../../../types/client-state";
import { reliableShape, typed } from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

export const appClientStateMessageSchema = z.object({
  type: z.literal(ClientToBffType.AppClientState),
  payload: typed<ClientState>(),
  ...reliableShape,
});
