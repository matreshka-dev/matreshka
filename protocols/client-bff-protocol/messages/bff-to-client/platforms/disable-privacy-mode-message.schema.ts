import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const disablePrivacyModeMessageSchema = z.object({
  type: z.literal(BffToClientType.DisablePrivacyMode),
  ...targetedShape,
  ...reliableShape,
});
