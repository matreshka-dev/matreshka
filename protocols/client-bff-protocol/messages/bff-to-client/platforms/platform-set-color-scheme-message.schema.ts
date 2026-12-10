import { z } from "zod";
import { reliableShape, targetedShape } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const platformSetColorSchemeMessageSchema = z.object({
  type: z.literal(BffToClientType.PlatformSetColorScheme),
  payload: z.object({ mode: z.enum(["light", "dark", "system"]) }),
  ...targetedShape,
  ...reliableShape,
});
