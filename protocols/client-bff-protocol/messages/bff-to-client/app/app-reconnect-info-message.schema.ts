import { z } from "zod";
import { reliableShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const appReconnectInfoMessageSchema = z.object({
  type: z.literal(BffToClientType.AppReconnectInfo),
  payload: z.object({ serverInstanceId: z.string() }),
  ...reliableShape,
});
