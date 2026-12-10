import { z } from "zod";
import { reliableShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const appNavigateMessageSchema = z.object({
  type: z.literal(BffToClientType.AppNavigate),
  payload: z.object({ path: z.string() }),
  ...reliableShape,
});
